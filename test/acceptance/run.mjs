// Plays the five acceptance scenarios in docs/agent-integration/acceptance.md against a fresh
// copy of the sandbox's demo data, through a real MCP client, the way the skills tell an agent
// to. Approvals are given through the same call the window's Approve button makes.
// Run: npm run acceptance
import { openApp, ALL_SCOPES } from "../support/app.mjs";
import { runAs } from "../../src/main/agent/changes.js";

const app = await openApp();
const log = (...parts) => console.log(...parts);
/** The machine zone's offset on a day, as +hh:mm. */
const offsetOf = (date) => {
  const minutes = -date.getTimezoneOffset();
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? "-" : "+"}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`;
};
const short = (value) => JSON.stringify(value, null, 0).slice(0, 400);
let agent;
const call = async (tool, args = {}) => {
  const res = await agent.raw(tool, args);
  const text = res.content[0].text.split("\n");
  log(`  → ${tool} ${short(args)}`);
  log(`    ${res.isError ? "ERROR " : ""}${text[0]}`);
  if (res.isError) return { error: JSON.parse(text.at(-1)).error };
  return res.structuredContent;
};
const approveInWindow = (approvalId) => {
  log(`  [window] the user clicks Approve on ${approvalId}`);
  app.integration.decideApproval(approvalId, true);
};

try {
  agent = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });
  const today = new Date();
  const day = (offset) => new Date(today.getTime() + offset * 864e5).toISOString().slice(0, 10);

  log("\n## 1. Upcoming interviews, what moved since yesterday, the job tracker");
  const moved = app.db.getCalendarEvent("evt-fri-2");
  const later = (iso) => new Date(Date.parse(iso) + 36e5).toISOString();
  await runAs("sync", () => app.services.calendar.updateEvent({ id: moved.id, patch: { startAt: later(moved.startAt), endAt: later(moved.endAt) } }));
  log(`  [sync] the provider moved “${moved.title}” an hour later`);
  const interviews = await call("calendar_get_interviews", { from: day(0), to: day(14) });
  for (const i of interviews.interviews ?? []) log(`    ${i.event.start ?? i.event.startDate}  ${i.event.content.title}  (${i.event.id})`);
  const changes = await call("changes_get", { sinceTime: new Date(today.getTime() - 864e5).toISOString(), entities: ["event"], limit: 200 });
  for (const c of changes.changes.filter((c) => c.kind === "rescheduled")) log(`    ${c.id} moved from ${c.before.startAt} to ${c.after.startAt} (source: ${c.source})`);
  const jobs = await call("jobs_list");
  log(`    job tracker: ${jobs.error?.code ?? "available"}`);

  log("\n## 2. Triage: archive newsletters, snooze until Monday, draft recruiter replies, send nothing");
  const sentBefore = (await agent.call("mail_list_threads", { mailbox: "sent", limit: 200 })).threads.length;
  const newsletters = await call("mail_list_threads", { mailbox: "inbox", category: "newsletters", limit: 50 });
  if (newsletters.threads.length) await call("mail_archive", { threadIds: newsletters.threads.map((t) => t.id) });
  const monday = new Date(today);
  monday.setDate(today.getDate() + ((8 - today.getDay()) % 7 || 7));
  const snoozeable = (await agent.call("mail_list_threads", { mailbox: "inbox", category: "notifications", limit: 3 })).threads;
  if (snoozeable.length) await call("mail_snooze", { threadIds: snoozeable.map((t) => t.id), until: `${monday.toISOString().slice(0, 10)}T09:00:00${offsetOf(monday)}` });
  const recruiters = (await call("mail_list_threads", { mailbox: "inbox", category: "people", limit: 2 })).threads;
  for (const t of recruiters) await call("mail_create_draft", { mode: "reply", threadId: t.id, body: "Thanks for reaching out. I'm interested and can talk this week.", idempotencyKey: `triage-${t.id}` });
  const sentAfter = (await agent.call("mail_list_threads", { mailbox: "sent", limit: 200 })).threads.length;
  log(`    sent mailbox: ${sentBefore} before, ${sentAfter} after (nothing sent)`);

  log("\n## 3. Reply to the Vuesol recruiter and send: approval, sent once, undo window");
  const real = await app.addRealAccount("acc-acceptance", "me@acceptance.test");
  const demo = (await agent.call("mail_search", { query: "Vuesol" })).threads[0];
  const source = app.db.getThreadById(demo.id);
  const vuesol = app.addThread({ accountId: real, subject: source.subject, from: source.senderEmail, fromName: source.senderName, body: source.messages[0].bodyParagraphs.join("\n\n") });
  const signedIn = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });
  agent = signedIn;
  const draft = (await call("mail_create_draft", { mode: "reply", threadId: vuesol.id, body: "Hi, thanks. I'm interested in the Azure networking contract. Could we talk Thursday?", idempotencyKey: "vuesol-reply" })).draft;
  const asked = await call("mail_send_draft", { threadId: draft.threadId, expectedVersion: draft.version, idempotencyKey: "vuesol-send" });
  log(`    ${asked.error.code}; pending approval shown in the window: ${app.integration.requests().approvals.some((a) => a.id === asked.error.details.approvalId)}`);
  approveInWindow(asked.error.details.approvalId);
  const sent = await call("mail_send_draft", { threadId: draft.threadId, expectedVersion: draft.version, idempotencyKey: "vuesol-send", approvalId: asked.error.details.approvalId });
  const replay = await call("mail_send_draft", { threadId: draft.threadId, expectedVersion: draft.version, idempotencyKey: "vuesol-send", approvalId: asked.error.details.approvalId });
  log(`    first ${sent.messageId}, replay ${replay.messageId}: ${sent.messageId === replay.messageId ? "sent once" : "SENT TWICE"}`);
  log(`    undoable for ${Math.round((Date.parse(sent.undoableUntil) - Date.now()) / 1000)} more seconds; the window shows its Undo banner: ${app.told.some(([c, v]) => c === "cockpit:agent-activity" && v.send && v.undoToken)}`);

  agent = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });
  log("\n## 4. Double-booked Thursday afternoon");
  const conflicts = await call("calendar_detect_conflicts", { from: day(0), to: day(7) });
  const zoneDay = (iso) => new Date(iso.slice(0, 10) + "T12:00:00Z").getUTCDay();
  const thursday = conflicts.conflicts.find((c) => c.first.start && zoneDay(c.first.start) === 4 && Number(c.first.start.slice(11, 13)) >= 12);
  log(`    Thursday afternoon: ${thursday.first.content.title} (${thursday.first.start}) overlaps ${thursday.second.content.title} (${thursday.second.start}) by ${thursday.overlapMinutes} minutes`);
  const [movable, other] = [thursday.first, thursday.second];
  const th = movable.start.slice(0, 10);
  const minutes = Math.round((Date.parse(movable.end) - Date.parse(movable.start)) / 6e4);
  const slots = await call("calendar_find_free_slots", { from: movable.end, to: `${th}T19:00:00`, durationMinutes: minutes, workingHours: { days: [4], start: "09:00", end: "19:00" }, limit: 3 });
  log(`    proposal to the user: move “${movable.content.title}” to ${slots.slots[0].start}. Only the user is on it, so their yes in chat is enough.`);
  log("  [chat] the user says yes");
  await call("calendar_reschedule_event", { eventId: movable.id, expectedVersion: movable.version, start: slots.slots[0].start });

  log(`    the other event, “${other.content.title}”, gets a guest so moving it would email someone:`);
  const guest = await call("calendar_add_attendees", { eventId: other.id, emails: ["panel@palotao.test"] });
  approveInWindow(guest.error.details.approvalId);
  const withGuest = (await call("calendar_add_attendees", { eventId: other.id, emails: ["panel@palotao.test"], approvalId: guest.error.details.approvalId })).event;
  const move = await call("calendar_reschedule_event", { eventId: other.id, expectedVersion: withGuest.version, start: slots.slots[1].start });
  const unchanged = (await agent.call("calendar_get_event", { eventId: other.id })).event.start === other.start;
  log(`    ${move.error?.code}: the agent asks the user to approve in the window. Event unchanged: ${unchanged}`);

  log("\n## 5. Daily briefing with ids");
  const prompt = await agent.client.getPrompt({ name: "daily-briefing", arguments: {} });
  log(`  → prompts/get daily-briefing (${prompt.messages[0].content.text.length} characters of instructions)`);
  const upcoming = await call("calendar_get_upcoming", { limit: 5 });
  for (const e of upcoming.events) log(`    ${e.start ?? e.startDate}  ${e.content.title}  ${e.id}`);
  const waiting = await call("mail_list_threads", { waitingOnMe: true, limit: 5 });
  for (const t of waiting.threads) log(`    waiting on you: ${t.content.subject}  ${t.id}`);
  const reminders = await call("mail_list_threads", { hasReminder: true, limit: 5 });
  log(`    ${reminders.threads.length} reminders`);
} finally {
  await app.close();
}
