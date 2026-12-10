// Round 3, mail: mailbox counts in one pass, and a private reply to a mailing-list sender.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { inMailboxView } from "../src/shared/mail.js";

let app;
before(async () => {
  app = await openApp();
});
after(() => app.close());

const BUILTIN = ["inbox", "pins", "drafts", "sent", "scheduled", "set_aside", "snoozed", "reminders", "trash", "spam", "archive", "blocked"];

test("mailbox counts equal the window's view rule applied thread by thread", async () => {
  const accounts = [await app.addRealAccount("acc-count-a", "a@count.test"), await app.addRealAccount("acc-count-b", "b@count.test"), await app.addRealAccount("acc-count-c", "c@count.test")];
  for (const accountId of accounts) for (const n of [1, 2, 3]) app.db.saveMailFolder({ id: `${accountId}-f${n}`, accountId, externalId: `ext-${n}`, parentId: null, name: `Folder ${n}` });
  const later = new Date(Date.now() + 864e5).toISOString();
  const states = [
    { mailbox: "inbox" },
    { mailbox: "inbox", isUnread: false },
    { mailbox: "inbox", isPinned: true },
    { mailbox: "inbox", isSetAside: true },
    { mailbox: "inbox", isSetAside: true, isPinned: true, reminderAt: later },
    { mailbox: "trash", isPinned: true },
    { mailbox: "trash", isSetAside: true, reminderAt: later },
    { mailbox: "trash", draft: { id: "drf", to: "", subject: "", body: "", revision: 1 } },
    { mailbox: "archive", reminderAt: later },
    { mailbox: "archive", draft: { id: "drf", to: "x@y.test", subject: "Re", body: "b", revision: 2 } },
    { mailbox: "drafts" },
    { mailbox: "sent", isUnread: false },
    { mailbox: "scheduled", scheduledSendAt: later },
    { mailbox: "snoozed", snoozedUntil: later },
    { mailbox: "snoozed", snoozedUntil: later, isPinned: true },
    { mailbox: "spam" },
    { mailbox: "blocked" },
    { mailbox: "folder", folderId: "f1" },
    { mailbox: "folder", folderId: "f2", isPinned: true, isUnread: false },
    { mailbox: "folder", folderId: "f2", isSetAside: true },
    { mailbox: "folder", folderId: "gone" },
    { mailbox: "inbox", folderId: "f3" },
    { mailbox: "archive", isPinned: false, isSetAside: false, draft: null }
  ];
  const made = [];
  accounts.forEach((accountId, a) => {
    states.forEach((state, s) => {
      // Not every account holds every state, so the accounts' counts differ.
      if ((s + a) % 4 === 3) return;
      const { mailbox, folderId, ...extra } = state;
      made.push(app.addThread({ accountId, subject: `State ${s}`, mailbox, extra: { ...extra, ...folderId ? { folderId: `${accountId}-${folderId}` } : {} } }));
    });
  });
  // One account's folder named on another account's thread counts for neither.
  made.push(app.addThread({ accountId: accounts[0], subject: "Elsewhere", mailbox: "folder", extra: { folderId: `${accounts[1]}-f1` } }));

  const counter = await app.connect({ scopes: ALL_SCOPES, name: "Counter", accountIds: accounts });
  const listed = (await counter.call("mail_list_mailboxes")).mailboxes;

  const threads = accounts.flatMap((accountId) => app.db.db.prepare("SELECT payload FROM threads WHERE account_id = ?").all(accountId).map((r) => JSON.parse(r.payload)));
  const tally = (shown) => ({ total: shown.length, unread: shown.filter((t) => t.isUnread).length });
  const expected = accounts.flatMap((accountId) => {
    const mine = threads.filter((t) => t.accountId === accountId);
    const folders = app.db.listMailFolders().filter((f) => f.accountId === accountId);
    return [
      ...BUILTIN.map((name) => ({ accountId, id: name, ...tally(mine.filter((t) => inMailboxView(t, name))) })),
      ...folders.map((f) => ({ accountId, id: f.id, ...tally(mine.filter((t) => inMailboxView(t, "folder", f.id))) }))
    ];
  });
  // Accounts may come in any order; each account's mailboxes keep theirs.
  const byAccount = (list) => list.toSorted((x, y) => x.accountId.localeCompare(y.accountId));
  assert.deepEqual(byAccount(listed.map(({ accountId, id, total, unread }) => ({ accountId, id, total, unread }))), byAccount(expected));
  assert.ok(expected.filter((m) => m.total > 0).length > 30, "the fixture fills most mailboxes");
});
