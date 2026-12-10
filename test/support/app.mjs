import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { LocalCockpitDatabase, createServices } from "../../src/main/index.js";
import { createAgentIntegration } from "../../src/main/agent/index.js";

const ROOT = new URL("../..", import.meta.url).pathname;

/**
 * The app as the agent layer sees it: a fresh database with the real migrations and demo data,
 * the window's services, and the MCP server started on loopback. `told` collects what the window
 * would have been sent; `notified` the desktop notifications.
 */
export async function openApp({ edition = "lite" } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "blackhole-agent-test-"));
  const db = new LocalCockpitDatabase(join(dir, "test.sqlite"));
  const services = createServices(db);
  const told = [];
  const notified = [];
  const integration = createAgentIntegration({
    store: db,
    services,
    edition: { kind: edition, name: "Blackhole Email" },
    appVersion: "0.0.0-test",
    sendChanges: () => told.push(["changes"]),
    tellWindow: (channel, value) => told.push([channel, value]),
    notify: (opts) => notified.push(opts),
    vault: { encrypt: async (s) => `sealed:${Buffer.from(s).toString("base64")}`, decrypt: async (c) => ({ value: Buffer.from(c.slice(7), "base64").toString() }) },
    undoSendMs: 1e4,
    paths: { userData: dir, exports: join(dir, "exports"), skills: join(ROOT, "agent-skills"), bridge: join(ROOT, "src/agent-bridge/agent-bridge.mjs"), claudeDesktopConfig: join(dir, "Claude", "claude_desktop_config.json") }
  });
  await integration.saveSettings({ enabled: true });
  const clients = [];
  const app = {
    dir,
    db,
    services,
    integration,
    told,
    notified,
    url: () => integration.status().url,
    accounts: () => db.getAllAccounts(),
    /** An MCP client holding a personal token with these scopes and accounts. */
    async connect({ scopes, accountIds, name = "Test agent", policy } = {}) {
      const allAccounts = db.getAllAccounts().map((a) => a.id);
      const made = integration.createToken({ name, scopes, accountIds: accountIds ?? allAccounts });
      if (policy) integration.updateClient(made.client.id, { policy });
      const client = new Client({ name: "blackhole-tests", version: "1.0.0" });
      await client.connect(new StreamableHTTPClientTransport(new URL(integration.status().url), { requestInit: { headers: { Authorization: `Bearer ${made.token}` } } }));
      clients.push(client);
      const raw = (name, args = {}) => client.callTool({ name, arguments: args });
      /** A tool error's body: the JSON on the last line of its text. */
      const errorOf = (res) => JSON.parse(res.content[0].text.split("\n").at(-1)).error;
      return {
        client,
        id: made.client.id,
        token: made.token,
        raw,
        /** The tool's structured result; a tool error throws with its code. */
        async call(name, args = {}) {
          const res = await raw(name, args);
          if (res.isError) {
            const body = errorOf(res);
            const err = new Error(`${name}: ${body.code}: ${body.message}`);
            Object.assign(err, { code: body.code, details: body.details, body });
            throw err;
          }
          return res.structuredContent;
        },
        /** The error a call fails with, or null. */
        async fails(name, args = {}) {
          const res = await raw(name, args);
          return res.isError ? errorOf(res) : null;
        }
      };
    },
    /** A signed-in (not sample) account, so sends are held for undo and go through the outbox. */
    async addRealAccount(id = "acc-real", email = "me@real.test") {
      db.upsertAccount({ id, email, displayName: email, provider: "gmail", authMode: "oauth", accessLevel: "send", syncStatus: "synced" });
      await db.saveAccountSecret(id, { accessToken: "test", refreshToken: "test", expiresAt: Date.now() + 36e5 });
      return id;
    },
    /** A received conversation on an account, with one message. */
    addThread({ id = `thr-test-${Math.random().toString(36).slice(2, 9)}`, accountId, subject = "Hello", from = "sender@outside.test", fromName = "Outside Sender", body = "Hi there.", html, mailbox = "inbox", at = new Date().toISOString(), attachments } = {}) {
      const account = db.getAccountById(accountId);
      const thread = {
        id,
        accountId,
        subject,
        snippet: body.slice(0, 100),
        senderName: fromName,
        senderEmail: from,
        senderInitials: "OS",
        senderColor: "#7C3AED",
        smartCategory: "people",
        mailbox,
        isUnread: true,
        isPinned: false,
        labels: [],
        lastMessageAt: at,
        messages: [
          {
            id: `${id}-m1`,
            threadId: id,
            senderName: fromName,
            senderEmail: from,
            senderInitials: "OS",
            senderColor: "#7C3AED",
            recipientEmail: account?.email ?? "me@example.com",
            sentAt: at,
            bodyParagraphs: body.split("\n\n"),
            ...html ? { htmlBody: html } : {},
            ...attachments ? { attachments } : {}
          }
        ]
      };
      db.insertThreadWithFts(thread);
      return db.getThreadById(id);
    },
    /** Approves the latest pending approval as the user would in the window. */
    approveLatest(approve = true) {
      const pending = integration.requests().approvals.at(-1);
      if (!pending) throw new Error("Nothing is waiting for approval.");
      integration.decideApproval(pending.id, approve);
      return pending;
    },
    async close() {
      for (const c of clients) await c.close().catch(() => void 0);
      await integration.stop();
      db.db.close();
      rmSync(dir, { recursive: true, force: true });
    }
  };
  return app;
}

export { SCOPES as ALL_SCOPES } from "../../src/main/agent/auth.js";
