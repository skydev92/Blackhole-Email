import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { openApp, ALL_SCOPES } from "./support/app.mjs";
import { addDays, freeWeek } from "./support/dates.mjs";
import { runAs } from "../src/main/agent/changes.js";

let app, one, two, accountId;
before(async () => {
  app = await openApp();
  accountId = app.accounts()[0].id;
  one = await app.connect({ scopes: ALL_SCOPES, name: "Agent One" });
  two = await app.connect({ scopes: ALL_SCOPES, name: "Agent Two" });
});
after(() => app?.close());

const day = freeWeek();

test("two writes from the same version: one wins, the other gets version_conflict", async () => {
  const event = (await one.call("calendar_create_event", { accountId, title: "Contested", start: `${day}T10:00:00` })).event;
  const results = await Promise.all([
    one.raw("calendar_reschedule_event", { eventId: event.id, expectedVersion: event.version, start: `${day}T11:00:00` }),
    two.raw("calendar_reschedule_event", { eventId: event.id, expectedVersion: event.version, start: `${day}T15:00:00` })
  ]);
  assert.deepEqual(results.map((r) => Boolean(r.isError)).sort(), [false, true]);
  const lost = results.find((r) => r.isError);
  const body = JSON.parse(lost.content[0].text.split("\n").at(-1)).error;
  assert.equal(body.code, "version_conflict");
  assert.equal(body.retryable, false, "the same call fails again; the agent re-reads first");
  assert.equal(body.details.currentVersion, event.version + 1);
});

test("a thread changed by sync between read and write is a conflict, not an overwrite", async () => {
  const threadId = (await one.call("mail_list_threads", { limit: 1 })).threads[0].id;
  const { thread } = await one.call("mail_get_thread", { threadId });
  runAs("sync", () => app.db.writeThread({ ...app.db.getThreadById(threadId), isUnread: !app.db.getThreadById(threadId).isUnread }));
  const err = await one.fails("mail_archive", { threadIds: [threadId], expectedVersions: { [threadId]: thread.version } });
  assert.equal(err.code, "version_conflict");
  assert.notEqual(app.db.getThreadById(threadId).mailbox, "archive");
  const { changes } = await one.call("changes_get", { since: 0, ids: [threadId], limit: 200 });
  assert.equal(changes.at(-1).source, "sync");
});

test("an event changed in the window between read and write is a conflict", async () => {
  const event = (await one.call("calendar_create_event", { accountId, title: "Edited in the window", start: `${addDays(day, 1)}T10:00:00` })).event;
  await runAs("user", () => app.services.calendar.updateEvent({ id: event.id, patch: { title: "Renamed by the user" } }));
  const err = await one.fails("calendar_update_event", { eventId: event.id, expectedVersion: event.version, title: "Agent title" });
  assert.equal(err.code, "version_conflict");
});
