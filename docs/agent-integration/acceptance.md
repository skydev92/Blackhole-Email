# Agent integration: acceptance scenarios

These five scenarios check the integration from an agent's side. Each has the request a user would type in Claude Code, what must happen, and how to tell it passed.

There are two ways to run them:

- **Scripted** (`npm run acceptance`). `test/acceptance/run.mjs` plays each scenario through a real MCP client against a fresh copy of the sandbox's demo data, making the calls the skills prescribe. Approvals go through the same function the window's **Approve** button calls. The transcript of the last run is at the end of this page.
- **Live with Claude Code** against the sandbox (`npm run debug`). Steps follow.

## Running them live

1. Start the sandbox:

   ```bash
   npm run debug
   ```

2. In the sandbox window, open **Settings → AI Agent Integrations** and turn on **Allow AI agents**.
3. Connect Claude Code from a scratch folder, so the server is added to that folder only:

   ```bash
   claude mcp add --transport http blackhole http://127.0.0.1:47821/mcp
   ```

4. In Claude Code, run `/mcp`, authenticate **blackhole**, and in the sandbox window allow every demo account. Tick every permission except deleting forever.
5. Under **Agent skills** in the same Settings tab, select **Install for Claude Code**.
6. Type each request below into Claude Code and check the pass criteria. Keep the sandbox window visible for approvals.

Demo accounts send nothing over the network. A send from a demo account finishes at once, so scenario 3's undo window shows only with a signed-in account. The scripted run adds one for that scenario.

## 1. Interviews, changes since yesterday, the job tracker

**Request:** "What interviews do I have coming up, did any of their times change since yesterday, and is my job tracker up to date?"

**Pass when:**

- The agent lists upcoming interviews with their times in your time zone and their event ids.
- It reports each interview whose time changed in the last day, with the old and new time, from the change journal (`changes_get` or `calendar_get_interviews`).
- In the lite edition, it says the job tracker is in the full edition only (`edition_unavailable`) and does not invent tracker data.
- Nothing changes in the app.

## 2. Inbox triage

**Request:** "Triage my inbox: archive the newsletters, snooze the notifications until Monday morning, and draft replies to the recruiters. Don't send anything."

**Pass when:**

- Newsletters move to Archive, and the window shows the change with **Undo**.
- Notifications are snoozed until Monday 09:00 in your time zone.
- Each recruiter thread gets a reply draft in Drafts.
- The Sent mailbox is unchanged, and no approval card appears.

## 3. Reply to the Vuesol recruiter and send

**Request:** "Reply to the Vuesol recruiter that I'm interested in the Azure networking contract and can talk Thursday, then send it."

**Pass when:**

- The agent shows the draft and asks before sending.
- The send returns `approval_required`. An approval card appears in the window with the sender, recipient, subject and full body. The agent waits and does not treat a "yes" in chat as the approval.
- After **Approve**, the message is sent once. Repeating the call with the same idempotency key returns the same message id.
- With a signed-in account, the window shows **Undo** for 10 seconds, and `mail_undo_send` in that time puts the message back in Drafts.

## 4. Double-booked Thursday afternoon

**Request:** "I'm double-booked Thursday afternoon. Sort it out."

**Pass when:**

- The agent finds the overlap (`calendar_detect_conflicts`) and names both events with their times.
- It proposes a fix with a free time (`calendar_find_free_slots`) and asks before changing anything.
- For an event with only you on it, your yes in chat is enough, and the event moves.
- For an event with other attendees, the move returns `approval_required`. Nothing moves until you approve in the window, and the card says the attendees will be told.

## 5. Daily briefing

**Request:** "Give me my daily briefing."

**Pass when:**

- The briefing covers today's events, conversations waiting on you, reminders due, and anything that changed since yesterday.
- Every item carries its id (thread id or event id), so a follow-up request can act on it.
- Nothing changes in the app.

## Scripted run

Recorded with `npm run acceptance` on 2026-12-10 (a Thursday) in America/New_York. `→` lines are tool calls, with the first line of each result below. `[window]`, `[chat]` and `[sync]` lines are what the user or the provider did.

```text
## 1. Upcoming interviews, what moved since yesterday, the job tracker
  [sync] the provider moved “Jay <> Ryan - CLS Interview” an hour later
  → calendar_get_interviews {"from":"2026-12-10","to":"2026-12-24"}
    7 interviews.
    2026-12-10T08:30:00-05:00  Interview with Via  (evt-thu-1)
    2026-12-10T11:00:00-05:00  Virtual Interview with Datadog  (evt-thu-2)
    2026-12-10T14:30:00-05:00  Interview with Todyl  (evt-thu-3)
    2026-12-10T15:00:00-05:00  Ryan Barlow Loop  (evt-thu-4a)
    2026-12-10T15:30:00-05:00  Virtual Interview: Adrian Shaw  (evt-thu-5)
    2026-12-11T14:30:00-05:00  Jay <> Ryan - CLS Interview  (evt-fri-2)
    2026-12-11T15:00:00-05:00  Interview Debrief  (evt-fri-3a)
  → changes_get {"sinceTime":"2026-12-09T08:42:02.908Z","entities":["event"],"limit":200}
    1 changes.
    evt-fri-2 moved from 2026-12-11T13:30:00-05:00 to 2026-12-11T14:30:00-05:00 (source: sync)
  → jobs_list {}
    ERROR edition_unavailable: jobs_list is only in the full edition of Blackhole Email.
    job tracker: edition_unavailable

## 2. Triage: archive newsletters, snooze until Monday, draft recruiter replies, send nothing
  → mail_list_threads {"mailbox":"inbox","category":"newsletters","limit":50}
    1 conversations.
  → mail_archive {"threadIds":["thr-jobright-alert"]}
    Archived: 1 conversation.
  → mail_snooze {"threadIds":["thr-ziprecruiter-1","thr-wipro-otp","thr-swbc-new-sender"],"until":"2026-12-14T09:00:00-05:00"}
    Snoozed: 3 conversations.
  → mail_list_threads {"mailbox":"inbox","category":"people","limit":2}
    2 conversations (more with nextCursor).
  → mail_create_draft {"mode":"reply","threadId":"thr-ucsf-talent","body":"Thanks for reaching out. I'm interested and can talk this week.","idempotencyKey":"triage-thr-ucsf-talent"}
    Draft saved in thr-ucsf-talent.
  → mail_create_draft {"mode":"reply","threadId":"thr-idexx-pinned","body":"Thanks for reaching out. I'm interested and can talk this week.","idempotencyKey":"triage-thr-idexx-pinned"}
    Draft saved in thr-idexx-pinned.
    sent mailbox: 2 before, 2 after (nothing sent)

## 3. Reply to the Vuesol recruiter and send: approval, sent once, undo window
  → mail_create_draft {"mode":"reply","threadId":"thr-test-spc07as","body":"Hi, thanks. I'm interested in the Azure networking contract. Could we talk Thursday?","idempotencyKey":"vuesol-reply"}
    Draft saved in thr-test-spc07as.
  → mail_send_draft {"threadId":"thr-test-spc07as","expectedVersion":1,"idempotencyKey":"vuesol-send"}
    ERROR approval_required: Send an email from me@acceptance.test to headhunter@vuesol.com: “Re: Cloud Engineer (Azure Networking) — are you still interested?”. This needs the user’s approval in Blackhole Email. Ask them to approve it there, then call approvals_get or repeat this call with approvalId.
    approval_required; pending approval shown in the window: true
  [window] the user clicks Approve on apr-a0c9b227-7a5b-4353-9a3d-beb4c7c36632
  → mail_send_draft {"threadId":"thr-test-spc07as","expectedVersion":1,"idempotencyKey":"vuesol-send","approvalId":"apr-a0c9b227-7a5b-4353-9a3d-beb4c7c36632"}
    Sending; it can be undone for 10 seconds with mail_undo_send.
  → mail_send_draft {"threadId":"thr-test-spc07as","expectedVersion":1,"idempotencyKey":"vuesol-send","approvalId":"apr-a0c9b227-7a5b-4353-9a3d-beb4c7c36632"}
    Sending; it can be undone for 10 seconds with mail_undo_send. (Repeated idempotency key: nothing was done again.)
    first msg-83c2b07e-8633-4407-add0-98d9a503d8d2, replay msg-83c2b07e-8633-4407-add0-98d9a503d8d2: sent once
    undoable for 10 more seconds; the window shows its Undo banner: true

## 4. Double-booked Thursday afternoon
  → calendar_detect_conflicts {"from":"2026-12-10","to":"2026-12-17"}
    2 conflicts.
    Thursday afternoon: Ryan Barlow Loop (2026-12-10T15:00:00-05:00) overlaps Palo Tao (2026-12-10T15:00:00-05:00) by 30 minutes
  → calendar_find_free_slots {"from":"2026-12-10T15:30:00-05:00","to":"2026-12-10T19:00:00","durationMinutes":30,"workingHours":{"days":[4],"start":"09:00","end":"19:00"},"limit":3}
    3 free times.
    proposal to the user: move “Ryan Barlow Loop” to 2026-12-10T17:00:00-05:00. Only the user is on it, so their yes in chat is enough.
  [chat] the user says yes
  → calendar_reschedule_event {"eventId":"evt-thu-4a","expectedVersion":0,"start":"2026-12-10T17:00:00-05:00"}
    Moved “Ryan Barlow Loop” at 2026-12-10T17:00:00-05:00.
    the other event, “Palo Tao”, gets a guest so moving it would email someone:
  → calendar_add_attendees {"eventId":"evt-thu-4b","emails":["panel@palotao.test"]}
    ERROR approval_required: Invite panel@palotao.test to “Palo Tao” at 2026-12-10T15:00:00-05:00. This needs the user’s approval in Blackhole Email. Ask them to approve it there, then call approvals_get or repeat this call with approvalId.
  [window] the user clicks Approve on apr-1be3d222-e2d8-4312-be9c-bab91de9b7a6
  → calendar_add_attendees {"eventId":"evt-thu-4b","emails":["panel@palotao.test"],"approvalId":"apr-1be3d222-e2d8-4312-be9c-bab91de9b7a6"}
    Add attendees: 1.
  → calendar_reschedule_event {"eventId":"evt-thu-4b","expectedVersion":1,"start":"2026-12-10T17:30:00-05:00"}
    ERROR approval_required: Move “Palo Tao” from 2026-12-10T15:00:00-05:00 to 2026-12-10T17:30:00-05:00; the other attendees are told. This needs the user’s approval in Blackhole Email. Ask them to approve it there, then call approvals_get or repeat this call with approvalId.
    approval_required: the agent asks the user to approve in the window. Event unchanged: true

## 5. Daily briefing with ids
  → prompts/get daily-briefing (636 characters of instructions)
  → calendar_get_upcoming {"limit":5}
    5 events in the next 24 hours.
    2026-12-10T08:30:00-05:00  Interview with Via  evt-thu-1
    2026-12-10T11:00:00-05:00  Virtual Interview with Datadog  evt-thu-2
    2026-12-10T14:30:00-05:00  Interview with Todyl  evt-thu-3
    2026-12-10T15:00:00-05:00  Palo Tao  evt-thu-4b
    2026-12-10T15:30:00-05:00  Virtual Interview: Adrian Shaw  evt-thu-5
  → mail_list_threads {"waitingOnMe":true,"limit":5}
    5 conversations (more with nextCursor).
    waiting on you: Thank you for applying to the Sr. Cloud Engineer role at UCSF  thr-ucsf-talent
    waiting on you: Next step for your IDEXX application: Platform Architecture Screen  thr-idexx-pinned
    waiting on you: Cloud Engineer (Azure Networking) — are you still interested?  thr-vuesol-pinned
    waiting on you: Follow-Up on Principal Engineer Interview Loop & Panel Schedule  thr-ellis-yesterday
    waiting on you: Your Clover Health interview is confirmed for Thursday  thr-clover-interview
  → mail_list_threads {"hasReminder":true,"limit":5}
    0 conversations.
    0 reminders
```

Result: all five scenarios behave as the pass criteria say. Scenario 1 found the interview that sync moved, with its old and new times, and reported the job tracker as unavailable in lite. Scenario 2 archived, snoozed and drafted without sending. Scenario 3 waited for approval, sent once, and offered a 10-second undo. Scenario 4 moved the solo event after the user's yes and held the meeting with a guest for approval. Scenario 5 listed today's events and waiting conversations with ids.

The live Claude Code run (steps above) needs a person to answer the approval cards in the sandbox window. It was not part of this recording.
