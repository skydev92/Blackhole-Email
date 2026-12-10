// Repros for round 3 of the agent review, calendar part: each failed before its fix.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { openApp, ALL_SCOPES } from "./support/app.mjs";

let app, agent, accountId;
before(async () => {
  app = await openApp();
  [accountId] = app.accounts().map((a) => a.id);
  agent = await app.connect({ scopes: ALL_SCOPES });
});
after(() => app.close());

const insertEvent = (event) => app.db.db.prepare("INSERT INTO calendar_events (id, start_at, payload) VALUES (?, ?, ?)").run(event.id, event.startAt, JSON.stringify(event));
const titleOf = async (eventId) => (await agent.call("calendar_get_event", { eventId })).event.content.title;

test("undo still works after the app records a provider refusal on the event", async () => {
  const made = await agent.call("calendar_create_event", { accountId, title: "Refused once", start: "2036-03-02T10:00:00Z" });
  const changed = await agent.call("calendar_update_event", { eventId: made.event.id, title: "Refused twice" });

  // The provider turned the change down: the app marks the event, which rewrites its payload.
  app.db.markCalendarEventTurnedDown(made.event.id, "The calendar provider refused the change.");

  const undone = await agent.call("calendar_undo", { undoToken: changed.undoToken });
  assert.match(undone.undone, /Refused once/);
  assert.equal(await titleOf(made.event.id), "Refused once");
});

test("undo still works after a sync rewrites the event with nothing the user sees changed", async () => {
  const synced = {
    id: `gcal-${accountId}-round3-sync`,
    externalEventId: "round3-sync",
    accountId,
    title: "Synced standup",
    startAt: "2036-03-03T14:00:00.000Z",
    endAt: "2036-03-03T14:30:00.000Z",
    isAllDay: false,
    tone: "lavender",
    rsvp: "accepted",
    attendees: [],
    alertMinutes: [10]
  };
  insertEvent(synced);
  const changed = await agent.call("calendar_update_event", { eventId: synced.id, title: "Synced standup (moved room)" });

  // The next sync brings the provider's copy: the agent's title, plus the invitation UID it now has.
  const stored = app.db.getCalendarEvent(synced.id);
  app.db.upsertSyncedEvents([{ ...stored, iCalUid: "round3-sync@google.com" }]);
  assert.equal(app.db.getCalendarEvent(synced.id).iCalUid, "round3-sync@google.com", "the sync rewrote the event");

  await agent.call("calendar_undo", { undoToken: changed.undoToken });
  assert.equal(await titleOf(synced.id), "Synced standup");
});

test("undo is still refused once the user changed the event again in the window", async () => {
  const made = await agent.call("calendar_create_event", { accountId, title: "Retitled", start: "2036-03-04T10:00:00Z" });
  const changed = await agent.call("calendar_update_event", { eventId: made.event.id, title: "Retitled by the agent" });
  app.db.markCalendarEventTurnedDown(made.event.id, "The calendar provider refused the change.");

  app.services.calendar.updateEvent({ id: made.event.id, patch: { title: "Retitled by the user" } });

  const refused = await agent.fails("calendar_undo", { undoToken: changed.undoToken });
  assert.equal(refused?.code, "version_conflict");
  assert.equal(await titleOf(made.event.id), "Retitled by the user");
});

test("the calendar tools load without the app's main file", () => {
  // A fresh process: this one loaded src/main/index.js already through openApp.
  const tools = new URL("../src/main/agent/tools/calendar.js", import.meta.url).href;
  const script = `
    import { registerHooks } from "node:module";
    const loaded = [];
    registerHooks({ resolve(specifier, context, next) { const found = next(specifier, context); loaded.push(found.url); return found; } });
    try { await import(${JSON.stringify(tools)}); } catch (err) { loaded.push(\`failed: \${err.message}\`); }
    console.log(JSON.stringify(loaded));`;
  const loaded = JSON.parse(execFileSync(process.execPath, ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--input-type=module", "-e", script], { encoding: "utf8" }));
  assert.ok(loaded.some((url) => url.endsWith("/src/main/agent/time.js")), "the hook saw the tools' own imports");
  const unwanted = loaded.filter((url) => url.endsWith("/src/main/index.js") || url.includes("/node_modules/electron/") || url.startsWith("failed:"));
  assert.deepEqual(unwanted, [], "the tools load, and neither the app's main file nor electron comes with them");
});
