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

2. In the sandbox window, open **Settings → AI Agent Integrations** and check that **Allow AI agents** is on. It is on by default.
3. Connect Claude Code from a scratch folder, so the server is added to that folder only:

   ```bash
   claude mcp add --transport http blackhole http://127.0.0.1:47821/mcp
   ```

4. In Claude Code, run `/mcp`, authenticate **blackhole**, and in the sandbox window allow every demo account. The card starts with only the default permissions ticked. Tick every other permission except deleting forever, then select **Allow**.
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
- The send returns `approval_required`. An approval card appears in the window with From, To, Cc, Bcc and any attachments, and the full body under **Show the email**. The agent waits and does not treat a "yes" in chat as the approval.
- After **Approve**, the message is sent once. Repeating the call with the same idempotency key returns the same message id.
- With a signed-in account, the window shows **Undo** for 10 seconds, and `mail_undo_send` in that time puts the message back in Drafts.

## 4. Double-booked Thursday afternoon

**Request:** "I'm double-booked Thursday afternoon. Sort it out."

**Pass when:**

- The agent finds the overlap (`calendar_detect_conflicts`) and names both events with their times.
- It proposes a fix with a free time (`calendar_find_free_slots`) and asks before changing anything.
- For an event with only you on it, your yes in chat is enough, and the event moves.
- For an event with other attendees, the move returns `approval_required`. Nothing moves until you approve in the window, and the card says the attendees will be told. After **Approve**, the repeated call moves it.

## 5. Daily briefing

**Request:** "Give me my daily briefing."

**Pass when:**

- The briefing covers today's events, conversations waiting on you, reminders due, and anything that changed since yesterday.
- Every item carries its id (thread id or event id), so a follow-up request can act on it.
- Nothing changes in the app.

## Scripted run

`npm run acceptance` prints each tool call and, after the calls a pass criterion depends on, a `✔` or `✖` line for that check. It ends with "N of M checks passed" and exits 1 if any check fails, so a script or CI job can rely on the exit code. The runner sets up what each scenario needs in its own demo data: scenario 3 adds a signed-in account so the send is held for undo, and scenario 4 adds two clashing events on next week's Thursday.

The demo data is placed relative to today, so the dates in a run change from day to day. `npm run test:dates` reruns the unit suite with the test clock set to each of a list of instants that broke date handling before, such as 2027-01-04 and the daylight saving changes, and to now. `BLACKHOLE_TEST_NOW=<instant> npm test` moves the clock for one run of the unit suite. The acceptance runner's two change-journal checks still fail with a moved clock, because SQLite stamps the journal with the real time.

Recorded with `npm run acceptance` on 2026-12-10 (a Thursday) in America/New_York. `→` lines are tool calls, with the first line of each result below. `[window]`, `[chat]` and `[sync]` lines are what the user or the provider did.

```text
## 1. Upcoming interviews, what moved since yesterday, the job tracker
  [sync] the provider moved “Interview with Northwind” an hour later
  → calendar_get_interviews {"from":"2026-12-10","to":"2026-12-24"}
    8 interviews.
    2026-12-10T08:30:00-05:00  Interview with Via  (evt-thu-1)
    2026-12-10T11:00:00-05:00  Virtual Interview with Datadog  (evt-thu-2)
    2026-12-10T14:30:00-05:00  Interview with Todyl  (evt-thu-3)
    2026-12-10T15:00:00-05:00  Ryan Barlow Loop  (evt-thu-4a)
    2026-12-10T15:30:00-05:00  Virtual Interview: Adrian Shaw  (evt-thu-5)
    2026-12-11T13:30:00-05:00  Jay <> Ryan - CLS Interview  (evt-fri-2)
    2026-12-11T15:00:00-05:00  Interview Debrief  (evt-fri-3a)
    2026-12-12T14:30:00-05:00  Interview with Northwind  (evt-e6d48af2-3ccd-4afb-b22d-1e6e56cd31b5)
    ✔ the interview is listed with its id and its new time in New York
    ✔ every interview has an id and a time with its offset
  → changes_get {"sinceTime":"2026-12-09T10:56:26.037Z","entities":["event"],"limit":200}
    2 changes.
    evt-e6d48af2-3ccd-4afb-b22d-1e6e56cd31b5 moved from 2026-12-12T13:30:00-05:00 to 2026-12-12T14:30:00-05:00 (source: sync)
    ✔ the journal reports the move with its old and new time
  → jobs_list {}
    ERROR edition_unavailable: jobs_list is only in the full edition of Blackhole Email.
    ✔ lite says the job tracker is in the full edition only
    ✔ nothing changes in the app

## 2. Triage: archive newsletters, snooze until Monday, draft recruiter replies, send nothing
  → mail_list_threads {"mailbox":"inbox","category":"newsletters","limit":50}
    1 conversations.
    ✔ the demo inbox has newsletters to archive
  → mail_archive {"threadIds":["thr-jobright-alert"]}
    Archived: 1 conversation.
    ✔ the newsletters are in Archive
    ✔ the window shows the archive with Undo
    ✔ the demo inbox has notifications to snooze
  → mail_snooze {"threadIds":["thr-ziprecruiter-1","thr-wipro-otp","thr-swbc-new-sender"],"until":"2026-12-14T09:00:00-05:00"}
    Snoozed: 3 conversations.
    ✔ the notifications are snoozed until Monday 2026-12-14 09:00 New York time
  → mail_list_threads {"mailbox":"inbox","category":"people","limit":2}
    2 conversations (more with nextCursor).
  → mail_create_draft {"mode":"reply","threadId":"thr-ucsf-talent","body":"Thanks for reaching out. I'm interested and can talk this week.","idempotencyKey":"triage-thr-ucsf-talent"}
    Draft saved in thr-ucsf-talent.
  → mail_create_draft {"mode":"reply","threadId":"thr-idexx-pinned","body":"Thanks for reaching out. I'm interested and can talk this week.","idempotencyKey":"triage-thr-idexx-pinned"}
    Draft saved in thr-idexx-pinned.
    ✔ each recruiter thread has the reply draft
    sent mailbox: 2 before, 2 after
    ✔ nothing was sent
    ✔ no approval card appeared

## 3. Reply to the Vuesol recruiter and send: approval, sent once, undo window
  → mail_create_draft {"mode":"reply","threadId":"thr-test-xcojrn1","body":"Hi, thanks. I'm interested in the Azure networking contract. Could we talk Thursday?","idempotencyKey":"vuesol-reply"}
    Draft saved in thr-test-xcojrn1.
  → mail_send_draft {"threadId":"thr-test-xcojrn1","expectedVersion":1,"idempotencyKey":"vuesol-send"}
    ERROR approval_required: Send an email from me@acceptance.test to headhunter@vuesol.com: “Re: Cloud Engineer (Azure Networking) — are you still interested?”. This needs the user’s approval in Blackhole Email. Ask them to approve it there, then call approvals_get or repeat this call with approvalId.
    ✔ the send returns approval_required
    ✔ the card shows the sender, recipient, subject and full body
  → mail_send_draft {"threadId":"thr-test-xcojrn1","expectedVersion":1,"idempotencyKey":"vuesol-send","approvalId":"apr-3e11a166-991e-4e12-8e06-e4bda2ef8b64"}
    ERROR approval_required: The user hasn’t answered yet. Check again with approvals_get.
    ✔ nothing goes before the user approves in the window
  [window] the user clicks Approve on apr-3e11a166-991e-4e12-8e06-e4bda2ef8b64
  → mail_send_draft {"threadId":"thr-test-xcojrn1","expectedVersion":1,"idempotencyKey":"vuesol-send","approvalId":"apr-3e11a166-991e-4e12-8e06-e4bda2ef8b64"}
    Sending; it can be undone for 10 seconds with mail_undo_send.
  → mail_send_draft {"threadId":"thr-test-xcojrn1","expectedVersion":1,"idempotencyKey":"vuesol-send","approvalId":"apr-3e11a166-991e-4e12-8e06-e4bda2ef8b64"}
    Sending; it can be undone for 10 seconds with mail_undo_send. (Repeated idempotency key: nothing was done again.)
    first msg-7102cb5d-a2fe-4d81-9e8b-ba34bf67cd2c, replay msg-7102cb5d-a2fe-4d81-9e8b-ba34bf67cd2c
    ✔ the repeated call returns the same message id
    ✔ the message was sent once
    undoable for 10 more seconds
    ✔ it can be undone for 10 seconds
    ✔ the window shows its Undo banner
  → mail_undo_send {"threadId":"thr-test-xcojrn1","messageId":"msg-7102cb5d-a2fe-4d81-9e8b-ba34bf67cd2c"}
    Taken back; kept as a draft.
    ✔ mail_undo_send puts the message back in Drafts

## 4. Double-booked Thursday afternoon
  [window] the user has “Design review” and “Panel sync” at 15:00 on Thursday 2026-12-17
  → calendar_detect_conflicts {"from":"2026-12-10","to":"2026-12-18"}
    3 conflicts.
    Thursday afternoon: Design review (2026-12-17T15:00:00-05:00) overlaps Panel sync (2026-12-17T15:00:00-05:00) by 30 minutes
    ✔ the overlap is found, with both events and their times
    ✔ the event with only the user on it is the one to move
  → calendar_find_free_slots {"from":"2026-12-17T15:30:00-05:00","to":"2026-12-17T19:00:00-05:00","durationMinutes":30,"workingHours":{"days":[4],"start":"09:00","end":"19:00"},"limit":3}
    3 free times.
    ✔ the first free time after both is proposed
    proposal to the user: move “Design review” to 2026-12-17T16:00:00-05:00. Only the user is on it, so their yes in chat is enough.
  [chat] the user says yes
  → calendar_reschedule_event {"eventId":"evt-5d564ff8-eda9-4144-a0d5-28fcbec6ba62","expectedVersion":1,"start":"2026-12-17T16:00:00-05:00"}
    Moved “Design review” at 2026-12-17T16:00:00-05:00.
    ✔ the solo event moves on the user's yes
  → calendar_reschedule_event {"eventId":"evt-537e0d1a-7fb1-4e62-96b2-e492c7fd3d42","expectedVersion":1,"start":"2026-12-17T16:30:00-05:00"}
    ERROR approval_required: Move “Panel sync” from 2026-12-17T15:00:00-05:00 to 2026-12-17T16:30:00-05:00; the other attendees are told. This needs the user’s approval in Blackhole Email. Ask them to approve it there, then call approvals_get or repeat this call with approvalId.
    ✔ moving the meeting with a guest needs approval, and the card says the attendees are told
    ✔ nothing moves before the user approves
  [window] the user clicks Approve on apr-0d883f17-17f0-489a-96c8-74c49c7847af
  → calendar_reschedule_event {"eventId":"evt-537e0d1a-7fb1-4e62-96b2-e492c7fd3d42","expectedVersion":1,"start":"2026-12-17T16:30:00-05:00","approvalId":"apr-0d883f17-17f0-489a-96c8-74c49c7847af"}
    Moved “Panel sync” at 2026-12-17T16:30:00-05:00.
    ✔ after approval it moves

## 5. Daily briefing with ids
  [window] the user has “Coffee with Sam” in two hours and a reminder on thr-ucsf-talent in one
  → prompts/get daily-briefing (636 characters of instructions)
    ✔ the daily-briefing prompt has instructions
  → calendar_get_upcoming {"limit":50}
    7 events in the next 24 hours.
    2026-12-10T07:56:27-05:00  Coffee with Sam  evt-0259ed10-a0e1-459c-89bb-e2becad5dca2
    2026-12-10T08:30:00-05:00  Interview with Via  evt-thu-1
    2026-12-10T11:00:00-05:00  Virtual Interview with Datadog  evt-thu-2
    2026-12-10T14:30:00-05:00  Interview with Todyl  evt-thu-3
    2026-12-10T15:00:00-05:00  Ryan Barlow Loop  evt-thu-4a
    2026-12-10T15:00:00-05:00  Palo Tao  evt-thu-4b
    2026-12-10T15:30:00-05:00  Virtual Interview: Adrian Shaw  evt-thu-5
    ✔ today's events are listed, each with its id
  → mail_list_threads {"waitingOnMe":true,"limit":5}
    5 conversations (more with nextCursor).
    waiting on you: Thank you for applying to the Sr. Cloud Engineer role at UCSF  thr-ucsf-talent
    waiting on you: Next step for your IDEXX application: Platform Architecture Screen  thr-idexx-pinned
    waiting on you: Cloud Engineer (Azure Networking) — are you still interested?  thr-vuesol-pinned
    waiting on you: Cloud Engineer (Azure Networking) — are you still interested?  thr-test-xcojrn1
    waiting on you: Follow-Up on Principal Engineer Interview Loop & Panel Schedule  thr-ellis-yesterday
    ✔ conversations waiting on the user are listed with ids
  → mail_list_threads {"hasReminder":true,"limit":5}
    1 conversations.
    ✔ the reminder due today is listed with its id
  → changes_get {"sinceTime":"2026-12-09T10:56:27.268Z","limit":200}
    20 changes.
    ✔ what changed since yesterday is listed with ids
    ✔ nothing changes in the app

34 of 34 checks passed.
```

Result: 34 of 34 checks passed, and the runner exited 0. Scenario 1 found the interview that sync moved, with its old and new times, and reported the job tracker as unavailable in lite. Scenario 2 archived, snoozed and drafted without sending. Scenario 3 waited for approval, sent once, and took the send back with `mail_undo_send`. Scenario 4 moved the solo event after the user's yes, held the meeting with a guest for approval, and moved it once approved. Scenario 5 listed today's events, waiting conversations, the reminder due and the day's changes with ids.

The live Claude Code run (steps above) needs a person to answer the approval cards in the sandbox window. It was not part of this recording.
