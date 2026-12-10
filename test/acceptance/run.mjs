// Plays the five acceptance scenarios in docs/agent-integration/acceptance.md against a fresh copy
// of the sandbox's demo data, through a real MCP client, the way the skills tell an agent to.
// Approvals are given through the same call the window's Approve button makes. Each pass criterion
// is checked and logged with ✔ or ✖; the run exits 1 if any fails. Days are New York days counted
// from now, and the events a scenario needs are added for it, so it passes on any day at any hour.
// Run: npm run acceptance
import { openApp, ALL_SCOPES } from "../support/app.mjs";
import { addDays, dayOf, instant, onOrAfter, zoned } from "../support/dates.mjs";
import { runAs } from "../../src/main/agent/changes.js";

const log = (...parts) => console.log(...parts);
const failed = [];
let checks = 0;
/** One pass criterion. */
function check(ok, criterion, detail) {
  checks++;
  log(`    ${ok ? "✔" : "✖"} ${criterion}${ok || detail === undefined ? "" : `: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`);
  if (!ok) failed.push(criterion);
  return ok;
}
async function scenario(title, play) {
  log(`\n## ${title}`);
  try {
    await play();
  } catch (err) {
    check(false, "the scenario runs to the end", err instanceof Error ? err.stack : err);
  }
}

const app = await openApp();
const short = (value) => JSON.stringify(value, null, 0).slice(0, 400);
let agent;
/** A tool call as the agent makes it, logged with the first line of its result. */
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
/** Everything an agent could change, to show a read-only scenario changed nothing. */
const snapshot = () => JSON.stringify(["threads", "calendar_events", "calendar_series", "outbox_queue", "agent_approvals", "contacts", "automation_rules"].map((t) => app.db.db.prepare(`SELECT * FROM ${t} ORDER BY rowid`).all()));
const activities = () => app.told.filter(([c]) => c === "cockpit:agent-activity").map(([, v]) => v);

const today = dayOf();
const ownAccount = app.accounts()[0].id;
/** An event the user made in the window. */
const userEvent = (input) => runAs("user", () => app.services.calendar.createEvent({ accountId: ownAccount, ...input }));

try {
  agent = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });

  await scenario("1. Upcoming interviews, what moved since yesterday, the job tracker", async () => {
    const day = addDays(today, 2);
    const interview = await userEvent({ title: "Interview with Northwind", startAt: new Date(instant(day, "13:30")).toISOString(), endAt: new Date(instant(day, "14:15")).toISOString() });
    await runAs("sync", () => app.services.calendar.updateEvent({ id: interview.id, patch: { startAt: new Date(instant(day, "14:30")).toISOString(), endAt: new Date(instant(day, "15:15")).toISOString() } }));
    log(`  [sync] the provider moved “${interview.title}” an hour later`);
    const before = snapshot();
    const { interviews = [] } = await call("calendar_get_interviews", { from: today, to: addDays(today, 14) });
    for (const i of interviews) log(`    ${i.event.start ?? i.event.startDate}  ${i.event.content.title}  (${i.event.id})`);
    const listed = interviews.find((i) => i.event.id === interview.id);
    check(listed?.event.start === zoned(day, "14:30"), "the interview is listed with its id and its new time in New York", listed?.event.start);
    check(interviews.every((i) => i.event.id && /[+-]\d\d:\d\d$/.test(i.event.start ?? "+00:00")), "every interview has an id and a time with its offset");
    const { changes = [] } = await call("changes_get", { sinceTime: new Date(Date.now() - 864e5).toISOString(), entities: ["event"], limit: 200 });
    for (const c of changes.filter((c) => c.kind === "rescheduled")) log(`    ${c.id} moved from ${c.before.startAt} to ${c.after.startAt} (source: ${c.source})`);
    const moved = changes.find((c) => c.id === interview.id && c.kind === "rescheduled");
    check(moved?.before.startAt === zoned(day, "13:30") && moved?.after.startAt === zoned(day, "14:30") && moved?.source === "sync", "the journal reports the move with its old and new time", moved);
    const jobs = await call("jobs_list");
    check(jobs.error?.code === "edition_unavailable", "lite says the job tracker is in the full edition only", jobs.error ?? jobs);
    check(snapshot() === before, "nothing changes in the app");
  });

  await scenario("2. Triage: archive newsletters, snooze until Monday, draft recruiter replies, send nothing", async () => {
    const sent = async () => (await agent.call("mail_list_threads", { mailbox: "sent", limit: 200 })).threads.length;
    const sentBefore = await sent();
    const approvalsBefore = app.integration.requests().approvals.length;
    const newsletters = (await call("mail_list_threads", { mailbox: "inbox", category: "newsletters", limit: 50 })).threads;
    check(newsletters.length > 0, "the demo inbox has newsletters to archive");
    const archived = await call("mail_archive", { threadIds: newsletters.map((t) => t.id) });
    check(newsletters.every((t) => app.db.getThreadById(t.id).mailbox === "archive"), "the newsletters are in Archive");
    check(activities().some((a) => a.tool === "mail_archive" && a.undoToken && a.undoToken === archived.undoToken), "the window shows the archive with Undo");
    const monday = onOrAfter(addDays(today, 1), 1);
    const notifications = (await agent.call("mail_list_threads", { mailbox: "inbox", category: "notifications", limit: 3 })).threads;
    check(notifications.length > 0, "the demo inbox has notifications to snooze");
    await call("mail_snooze", { threadIds: notifications.map((t) => t.id), until: zoned(monday, "09:00") });
    const wakes = new Date(instant(monday, "09:00")).toISOString();
    check(notifications.every((t) => app.db.getThreadById(t.id).snoozedUntil === wakes), `the notifications are snoozed until Monday ${monday} 09:00 New York time`);
    const recruiters = (await call("mail_list_threads", { mailbox: "inbox", category: "people", limit: 2 })).threads;
    const reply = "Thanks for reaching out. I'm interested and can talk this week.";
    for (const t of recruiters) await call("mail_create_draft", { mode: "reply", threadId: t.id, body: reply, idempotencyKey: `triage-${t.id}` });
    const drafted = await Promise.all(recruiters.map((t) => agent.call("mail_get_thread", { threadId: t.id })));
    check(recruiters.length > 0 && drafted.every((r) => r.thread.hasDraft && app.db.getThreadById(r.thread.id).draft?.body === reply), "each recruiter thread has the reply draft");
    const sentAfter = await sent();
    log(`    sent mailbox: ${sentBefore} before, ${sentAfter} after`);
    check(sentAfter === sentBefore, "nothing was sent");
    check(app.integration.requests().approvals.length === approvalsBefore, "no approval card appeared");
  });

  await scenario("3. Reply to the Vuesol recruiter and send: approval, sent once, undo window", async () => {
    const real = await app.addRealAccount("acc-acceptance", "me@acceptance.test");
    const demo = (await agent.call("mail_search", { query: "Vuesol" })).threads[0];
    const source = app.db.getThreadById(demo.id);
    const vuesol = app.addThread({ accountId: real, subject: source.subject, from: source.senderEmail, fromName: source.senderName, body: source.messages[0].bodyParagraphs.join("\n\n") });
    agent = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });
    const words = "Hi, thanks. I'm interested in the Azure networking contract. Could we talk Thursday?";
    const draft = (await call("mail_create_draft", { mode: "reply", threadId: vuesol.id, body: words, idempotencyKey: "vuesol-reply" })).draft;
    const send = { threadId: draft.threadId, expectedVersion: draft.version, idempotencyKey: "vuesol-send" };
    const asked = await call("mail_send_draft", send);
    check(asked.error?.code === "approval_required", "the send returns approval_required", asked.error ?? asked);
    const approvalId = asked.error?.details?.approvalId;
    const card = app.integration.requests().approvals.find((a) => a.id === approvalId);
    check(card?.details.from === "me@acceptance.test" && card.details.to.includes(source.senderEmail) && card.details.subject === draft.subject && card.details.body === words, "the card shows the sender, recipient, subject and full body", card?.details);
    const early = await call("mail_send_draft", { ...send, approvalId });
    check(early.error?.code === "approval_required", "nothing goes before the user approves in the window", early.error ?? early);
    approveInWindow(approvalId);
    const sent = await call("mail_send_draft", { ...send, approvalId });
    const replay = await call("mail_send_draft", { ...send, approvalId });
    log(`    first ${sent.messageId}, replay ${replay.messageId}`);
    check(Boolean(sent.messageId) && replay.messageId === sent.messageId, "the repeated call returns the same message id");
    const outgoing = app.db.getThreadById(vuesol.id).messages.filter((m) => m.bodyParagraphs?.join("\n\n").includes("Azure networking contract") && m.deliveryStatus);
    check(outgoing.length === 1, "the message was sent once", outgoing.length);
    const seconds = (Date.parse(sent.undoableUntil) - Date.now()) / 1e3;
    log(`    undoable for ${Math.round(seconds)} more seconds`);
    check(seconds > 0 && seconds <= 10, "it can be undone for 10 seconds", seconds);
    check(activities().some((a) => a.send && a.undoToken), "the window shows its Undo banner");
    const undone = await call("mail_undo_send", { threadId: sent.threadId, messageId: sent.messageId });
    const after = app.db.getThreadById(vuesol.id);
    check(undone.undone === true && !after.messages.some((m) => m.id === sent.messageId) && after.draft?.body === words, "mail_undo_send puts the message back in Drafts", { undone, draft: after.draft?.body });
  });

  await scenario("4. Double-booked Thursday afternoon", async () => {
    agent = await app.connect({ scopes: ALL_SCOPES, name: "Claude Code" });
    // The Thursday after the demo week, so only these two overlap that afternoon.
    const thursday = onOrAfter(onOrAfter(addDays(today, 1), 0), 4);
    const at = (time) => new Date(instant(thursday, time)).toISOString();
    const solo = await userEvent({ title: "Design review", startAt: at("15:00"), endAt: at("15:30") });
    const panel = await userEvent({ title: "Panel sync", startAt: at("15:00"), endAt: at("16:00"), attendees: ["panel@palotao.test"] });
    log(`  [window] the user has “${solo.title}” and “${panel.title}” at 15:00 on Thursday ${thursday}`);
    const { conflicts = [] } = await call("calendar_detect_conflicts", { from: today, to: addDays(thursday, 1) });
    const afternoon = conflicts.filter((c) => c.first.start?.startsWith(thursday) && c.first.start.slice(11, 13) >= "12");
    const pair = afternoon.find((c) => [c.first.id, c.second.id].sort().join() === [solo.id, panel.id].sort().join());
    if (pair) log(`    Thursday afternoon: ${pair.first.content.title} (${pair.first.start}) overlaps ${pair.second.content.title} (${pair.second.start}) by ${pair.overlapMinutes} minutes`);
    check(Boolean(pair) && afternoon.length === 1, "the overlap is found, with both events and their times", afternoon);
    if (!pair) return;
    const [movable, other] = pair.first.hasOtherAttendees ? [pair.second, pair.first] : [pair.first, pair.second];
    check(movable.id === solo.id && other.hasOtherAttendees, "the event with only the user on it is the one to move");
    const { slots = [] } = await call("calendar_find_free_slots", { from: movable.end, to: zoned(thursday, "19:00"), durationMinutes: 30, workingHours: { days: [4], start: "09:00", end: "19:00" }, limit: 3 });
    check(slots[0]?.start === zoned(thursday, "16:00"), "the first free time after both is proposed", slots[0]);
    log(`    proposal to the user: move “${movable.content.title}” to ${slots[0]?.start}. Only the user is on it, so their yes in chat is enough.`);
    log("  [chat] the user says yes");
    const moved = await call("calendar_reschedule_event", { eventId: movable.id, expectedVersion: movable.version, start: slots[0].start });
    check(moved.event?.start === slots[0].start, "the solo event moves on the user's yes", moved.error ?? moved.event?.start);
    const ask = await call("calendar_reschedule_event", { eventId: other.id, expectedVersion: other.version, start: slots[1].start });
    const card = app.integration.requests().approvals.find((a) => a.id === ask.error?.details?.approvalId);
    check(ask.error?.code === "approval_required" && /attendees/.test(card?.summary ?? ""), "moving the meeting with a guest needs approval, and the card says the attendees are told", card?.summary ?? ask);
    check((await agent.call("calendar_get_event", { eventId: other.id })).event.start === other.start, "nothing moves before the user approves");
    approveInWindow(ask.error.details.approvalId);
    const approved = await call("calendar_reschedule_event", { eventId: other.id, expectedVersion: other.version, start: slots[1].start, approvalId: ask.error.details.approvalId });
    check(approved.event?.start === slots[1].start, "after approval it moves", approved.error ?? approved.event?.start);
  });

  await scenario("5. Daily briefing with ids", async () => {
    const soon = await userEvent({ title: "Coffee with Sam", startAt: new Date(Date.now() + 2 * 36e5).toISOString(), endAt: new Date(Date.now() + 3 * 36e5).toISOString() });
    const remindMe = (await agent.call("mail_list_threads", { mailbox: "inbox", limit: 1 })).threads[0].id;
    await runAs("user", () => app.services.mail.updateThreads([remindMe], { reminderAt: new Date(Date.now() + 36e5).toISOString() }));
    log(`  [window] the user has “${soon.title}” in two hours and a reminder on ${remindMe} in one`);
    const before = snapshot();
    const prompt = await agent.client.getPrompt({ name: "daily-briefing", arguments: {} });
    log(`  → prompts/get daily-briefing (${prompt.messages[0].content.text.length} characters of instructions)`);
    check(prompt.messages[0].content.text.length > 50, "the daily-briefing prompt has instructions");
    const { events = [] } = await call("calendar_get_upcoming", { limit: 50 });
    for (const e of events) log(`    ${e.start ?? e.startDate}  ${e.content.title}  ${e.id}`);
    check(events.some((e) => e.id === soon.id) && events.every((e) => e.id), "today's events are listed, each with its id");
    const { threads: waiting = [] } = await call("mail_list_threads", { waitingOnMe: true, limit: 5 });
    for (const t of waiting) log(`    waiting on you: ${t.content.subject}  ${t.id}`);
    check(waiting.length > 0 && waiting.every((t) => t.id && t.waitingOnMe), "conversations waiting on the user are listed with ids");
    const { threads: reminders = [] } = await call("mail_list_threads", { hasReminder: true, limit: 5 });
    check(reminders.some((t) => t.id === remindMe), "the reminder due today is listed with its id", reminders.map((t) => t.id));
    const { changes = [] } = await call("changes_get", { sinceTime: new Date(Date.now() - 864e5).toISOString(), limit: 200 });
    check(changes.some((c) => c.kind === "rescheduled") && changes.every((c) => c.id), "what changed since yesterday is listed with ids");
    check(snapshot() === before, "nothing changes in the app");
  });
} finally {
  await app.close();
}

log(`\n${checks - failed.length} of ${checks} checks passed.${failed.length ? ` Failed:\n${failed.map((f) => `  - ${f}`).join("\n")}` : ""}`);
process.exitCode = failed.length ? 1 : 0;
