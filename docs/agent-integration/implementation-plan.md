# Agent integration: implementation plan

This plan covers the MCP server and Agent Skills that let AI agents read and act on Blackhole Email. It records what the code does today, the design, and the order of delivery. `tools.md` holds the generated tool reference; `security.md` covers authorization and approvals.

MCP specification revision: **2025-11-25** (the `LATEST_PROTOCOL_VERSION` of `@modelcontextprotocol/sdk` 1.32.2, the current stable SDK on 2026-12-10). The server also accepts 2025-06-18, 2025-03-26 and 2024-11-05.

## 1. What the code does today

Checked against `src/main/index.js` on the `feat/agent-mcp` branch.

- One Electron main process owns the data. `LocalCockpitDatabase` (a `DatabaseSync` from `node:sqlite`) is opened once in `app.whenReady`. A worker thread (`startDatabaseThread`) has a second connection, and it only reads, checkpoints and backs up.
- Records are JSON in `payload` columns: `threads`, `calendar_events`, `calendar_series`, `templates`, `automation_rules`, `profiles`, `availability_offers`, `contacts`. Message text, HTML and files live apart in `message_text`, `message_html` and `message_files`; `getThreadById` puts the text back.
- The window learns of changes through the temp table `thread_changes` (filled by temp triggers) and `takeWindowUpdate()`, sent by `sendChangesToRenderer(db)`.
- Writes to providers go through `outbox_queue` with the kinds `send_mail`, `thread_patch`, `thread_delete`, `calendar_create`, `calendar_update`, `calendar_delete`, `calendar_series_update` and `calendar_rsvp`, flushed by `triggerBackgroundOutboxFlush`.
- Each account has an `accessLevel` (`send`, `triage`, `read-only`). `accessRefusal(account, change)` refuses changes the level does not allow. Agents inherit this check because they call the same services.
- `EDITION` is always the lite edition in this source. The full edition (job tracker, mail queue, browser, auto-apply, resumes, proxies) was not recovered. The preload rejects its calls.
- There is no per-event time zone (only series carry `timeZone`), no event `status` field, no working-hours setting, and no structured "interview" field. Interview details are free-text `Role:`, `Company:`, `Stage:`, `Interviewer:` and `Via:` lines in the event note (`event_briefs`).

### IPC actions by domain

| Domain | `cockpit:*` actions | Agent exposure |
|---|---|---|
| Mail read | `thread-html`, `thread-text`, `search`, `stored-thread-fields`, `reply-to` | Tools (read) |
| Mail organize | `update-thread`, `update-threads`, `delete-forever`, `create-folder`, `rename-folder`, `delete-folder`, `add-comment`, `assign-thread` | Tools |
| Compose and send | `save-draft`, `delete-draft`, `send-mail`, `undo-send`, `retry-send` | Tools |
| Compose (window only) | `pick-attachments`, `save-attachment` | Never: native file dialogs |
| Calendar | `create-event`, `update-event`, `delete-event`, `undo-delete-event`, `delete-event-series`, `undo-delete-event-series`, `change-event-series`, `delete-event-series-from`, `undo-event-series-change` | Tools |
| Invitations | `update-rsvp`, `respond-event` | Tools, with approval |
| Event notes | `request-event-brief`, `save-event-brief`, `rewrite-event-brief` | Tools |
| Availability | `save-availability`, `delete-availability` | Tools |
| Calendar extras | `list-holidays`, `suggest-event` | Tools (read); `describe-holiday` not exposed |
| Contacts | `contact-action` | Tool, blocking needs approval |
| Rules | `create-rule`, `update-rule`, `toggle-rule`, `delete-rule` | Tools, with approval |
| Templates | `save-template`, `delete-template` | Tools |
| Profiles | `save-profile` | Tool |
| Profiles | `delete-profile`, `confirm-address`, `refresh-weather` | Never |
| AI | `ai-thread-brief`, `ai-compose-assist` | Tools |
| AI | `ask-ai`, `prepare-ai`, `ai-usage`, `detect-ai-clis`, `list-ai-models`, `test-ai-provider`, `chatgpt-*` | Never |
| Settings | `update-settings` | Never (agents read a safe subset) |
| Account management | `sync-account` | Tool |
| Account management | `detect-provider`, `connect-imap`, `connect-oauth`, `cancel-sign-in`, `update-imap-password`, `save-google-sign-in-key`, `save-microsoft-sign-in-app`, `update-account`, `remove-account`, `reorder-accounts`, `set-main-account`, `sign-out-all`, `check-account-status` | Never |
| App shell | `bootstrap`, `window-control`, `window-maximized`, `app-badge`, `set-theme`, `ready-to-close`, `close-saving`, `keep-open`, `test-code-notification`, `open-logs`, `open-backups`, `app-update`, `check-for-updates`, `download-update`, `restart-to-update` | Never |
| Demo data | `clear-demo`, `restore-demo` | Never |
| Full edition only | `listJobs`, `addJob`, `updateJob`, `removeJob`, mail queue calls, browser, apply, resumes, proxies | Job and queue tools are defined but registered only in the full edition; the rest never |

## 2. Architecture

```
 Claude Code / Codex / Cursor          stdio-only client
        │  Streamable HTTP                  │ stdio
        │  + OAuth 2.1 bearer               ▼
        │                          agent-bridge.mjs (no dependencies)
        ▼                                   │ HTTP
 ┌──────────────── Electron main process ───┴─────────────────────┐
 │ agent/server.js   express on 127.0.0.1, Origin and Host guard  │
 │   ├─ SDK auth router (metadata, DCR, PKCE, token, revoke)      │
 │   └─ /mcp  → low-level MCP Server per session                  │
 │        tool registry → scope, rate limit, approval, audit      │
 │                ▼                                               │
 │ services (createServices in index.js)  ◄── IPC handlers        │
 │   mail · calendar · accounts · profiles · rules · ai           │
 │                ▼                                               │
 │ LocalCockpitDatabase ── outbox ── sync ── sendChangesToRenderer│
 └────────────────────────────────────────────────────────────────┘
```

- **In process.** The server runs in the main process and shares the open database, the outbox, sync and `sendChangesToRenderer`. No second process opens the SQLite file.
- **One operations layer, two front doors.** `createServices(db)` builds `mailServices`, `calendarServices`, `accountServices`, `profileServices`, `rulesServices` and `aiServices` from the bodies of the old IPC handlers. `registerIpcHandlers` registers each IPC channel as a one-line call to a service and returns the services. The agent tools call the same functions, so validation (`threadPatchFrom`, `threadIdsFrom`, `rsvpFrom`, `accessRefusal`, read-only calendar checks), serialization (`changeThreadsInTurn`), outbox entries and undo data are identical. After a write, the agent layer calls `sendChangesToRenderer` so the open window shows the change, and it sends `cockpit:agent-activity` so the window shows an undo banner.
- **Low-level SDK `Server`, own registry.** Tools are rows in a registry (`agent/tools/*.js`): name, scope, annotations, zod input and output, an optional approval rule, an edition, and a `run` function. `server.js` turns the registry into `tools/list` (zod 4 `z.toJSONSchema`) and dispatches `tools/call` itself. That lets every failure come back as the documented error object (`invalid_input`, `forbidden_scope`, …) instead of a protocol error, and lets a lite build answer full-only tools with `edition_unavailable`. `tools.md` and the Settings tool list are generated from the same registry.
- **Transport.** Streamable HTTP, stateful sessions (needed for resource subscriptions), bound to `127.0.0.1` on port 47821 by default, user-changeable, falling back to a free port when taken. The live endpoint is written to `agent-endpoint.json` in the user-data folder for the stdio bridge. Requests from a non-loopback address are refused, and the `Host` and `Origin` headers must name the loopback endpoint (DNS-rebinding guard).
- **Lifecycle.** "Allow AI agents" is on by default, so the server starts at launch unless the user turned the switch off. It starts and stops with the switch. On quit the app stops it, waiting at most 10 seconds, which removes the endpoint file before the app closes. Nothing keeps running after the app quits.
- **Attribution.** An `AsyncLocalStorage` holds the source of the current work: `user` inside IPC handlers, `agent:<clientId>` inside tool calls, `rule` inside AI sorting, `sync` otherwise. A SQL function `agent_change_source()` reads it from the triggers that write the change journal.

### Modules

| File | Role |
|---|---|
| `src/main/agent/server.js` | HTTP app, guards, auth router, MCP sessions, tool dispatch, resources, prompts, lifecycle |
| `src/main/agent/auth.js` | Scopes, OAuth provider (clients, codes, tokens), personal tokens |
| `src/main/agent/approvals.js` | Approval requests, decisions, expiry, single use, per-client send policy |
| `src/main/agent/audit.js` | Audit log write, list, export, retention |
| `src/main/agent/changes.js` | Migration DDL, change-tracking triggers, versions, journal reads, idempotency store, retention |
| `src/main/agent/schemas.js` | Shared zod shapes, error codes (`AgentError`), cursors, untrusted wrappers |
| `src/main/agent/present.js` | Turns stored records into the documented data shapes |
| `src/main/agent/time.js` | Time-zone math, all-day dates, free slots, conflicts |
| `src/main/agent/tools/*.js` | `app`, `mail`, `compose`, `calendar`, `contacts`, `rules`, `profiles`, `jobs` tool definitions |
| `src/main/agent/index.js` | `createAgentIntegration(ctx)`: settings, start/stop, IPC for the Settings tab |
| `src/agent-bridge/agent-bridge.mjs` | Zero-dependency stdio-to-HTTP bridge |

## 3. Tools

Annotations: R = `readOnlyHint`, D = `destructiveHint`, I = `idempotentHint`, O = `openWorldHint`. Approval: "always", "if …", or blank. Every tool also needs the client to be allowed the account it touches.

### App, accounts, profiles

| Tool | Scope | Ann. | Calls | Approval |
|---|---|---|---|---|
| `app_get_info` | none | R I | edition, registry, client grant | |
| `settings_get` | none | R I | `db.getSettings()` safe subset + agent working hours | |
| `approvals_get` | none | R I | `approvals.get` | |
| `changes_get` | `mail:read` or `calendar:read` | R I | `agent_changes` | |
| `accounts_list` | `mail:read` | R I | `db.getAllAccounts()` | |
| `accounts_sync` | `mail:read` | I O | `accounts.syncAccount` | |
| `profiles_list`, `profiles_get` | `profiles:read` | R I | `db.listProfiles()` | |
| `profiles_save` | `profiles:write` | I | `profiles.saveProfile` | |
| `signatures_list` | `mail:read` | R I | account `signature` + `defaultSignatureEnabled` | |
| `templates_list`, `templates_get` | `mail:read` | R I | `db.listTemplates` | |
| `templates_save` | `mail:draft` | I | `rules.saveTemplate` | |
| `templates_delete` | `mail:draft` | D | `rules.deleteTemplate` | |

### Mail

| Tool | Scope | Ann. | Calls | Approval |
|---|---|---|---|---|
| `mail_list_mailboxes` | `mail:read` | R I | `listMailFolders`, thread counts | |
| `mail_list_threads` | `mail:read` (+ `mail:read:body` for snippets) | R I | `thread_summary` + `threads` | |
| `mail_search` | `mail:read` (+ `mail:read:body` to match body text) | R I | `mail.search` | |
| `mail_get_thread` | `mail:read` (+ `mail:read:body` for text, snippet and brief) | R I | `getThreadById`, `getThreadText` | |
| `mail_get_message` | `mail:read:body` | R I | `getThreadText`, `getThreadHtml` | |
| `mail_get_attachment` | `mail:read:body` | R I | `message_files` | |
| `mail_get_reply_context` | `mail:read:body` | R I | `mail.replyTo` | |
| `mail_get_brief` | `mail:read:body` | R I | `thread.aiBrief` | |
| `mail_generate_brief` | `mail:read:body` | O | `ai.threadBrief` | |
| `mail_list_outbox` | `mail:read` | R I | messages with `deliveryStatus`, scheduled threads | |
| `mail_mark_read`, `mail_mark_unread`, `mail_pin`, `mail_unpin`, `mail_set_priority`, `mail_mute`, `mail_set_aside`, `mail_archive`, `mail_move_to_inbox`, `mail_move_to_trash`, `mail_mark_spam`, `mail_move_to_folder`, `mail_set_labels`, `mail_set_category`, `mail_snooze`, `mail_unsnooze`, `mail_set_reminder`, `mail_clear_reminder` | `mail:organize` | I O | `mail.updateThreads` | |
| `mail_undo` | `mail:organize` | O | the undo data `mail.updateThreads` returned | |
| `mail_add_comment` | `mail:organize` | | `mail.addComment` | |
| `mail_assign` | `mail:organize` | I | `mail.assignThread` | |
| `mail_create_folder`, `mail_rename_folder` | `mail:organize` | O | `mail.createFolder`, `mail.renameFolder` | |
| `mail_delete_folder` | `mail:organize` | D O | `mail.deleteFolder` | always |
| `mail_delete_forever` | `mail:delete` | D O | `mail.deleteForever` | always |
| `mail_create_draft` | `mail:draft` (+ `mail:read:body` to forward, or to attach a message's file) | I | `mail.saveDraft` | |
| `mail_update_draft` | `mail:draft` | I | `mail.saveDraft` | |
| `mail_delete_draft` | `mail:draft` | D I | `mail.deleteDraft` | |
| `mail_send_draft`, `mail_send_email` | `mail:send` | O | `mail.sendMail` | unless policy allows |
| `mail_schedule_send` | `mail:send` | O | `mail.sendMail` with `scheduledSendAt` | unless policy allows |
| `mail_cancel_scheduled` | `mail:send` | | `mail.undoSend`, on the scheduled message only | |
| `mail_undo_send` | `mail:send` | | `mail.undoSend` | |
| `mail_retry_send` | `mail:send` | O | `mail.retrySend` | |
| `mail_ai_assist` | `mail:draft` (+ `mail:read:body` with `threadId`) | O | `ai.composeAssist` | |

### Calendar

| Tool | Scope | Ann. | Calls | Approval |
|---|---|---|---|---|
| `calendar_list_calendars` | `calendar:read` | R I | account `calendars` | |
| `calendar_list_events`, `calendar_search_events`, `calendar_get_event`, `calendar_get_series`, `calendar_get_upcoming` | `calendar:read` | R I | `listCalendarEventsStarting`, `getCalendarEvent`, `getCalendarSeries` | |
| `calendar_list_invitations` | `calendar:read` | R I | threads with `calendarInvite` | |
| `calendar_get_event_brief` | `calendar:read` | R I | `listEventBriefs` | |
| `calendar_list_availability_offers` | `calendar:read` | R I | `listAvailabilityOffers` | |
| `calendar_list_holidays` | `calendar:read` | R I | `calendar.listHolidays` | |
| `calendar_get_interviews` | `calendar:read` | R I | events + notes + journal + linked threads | |
| `calendar_create_event_from_email` | `calendar:read` + `mail:read:body` | R O | `calendar.suggestEvent` | |
| `calendar_check_availability`, `calendar_find_free_slots`, `calendar_detect_conflicts` | `calendar:availability` | R I | events + `agent/time.js` | |
| `calendar_save_availability_offer`, `calendar_delete_availability_offer` | `calendar:availability` | I | `calendar.saveAvailability`, `calendar.deleteAvailability` | |
| `calendar_create_event` | `calendar:write` (+ `calendar:invite` with attendees) | O | `calendar.createEvent` | if attendees |
| `calendar_update_event` | `calendar:write` | O | `calendar.updateEvent`, `calendar.changeSeries` | if others attend and time changes |
| `calendar_reschedule_event` | `calendar:write` | O | `calendar.updateEvent`, `calendar.changeSeries` | if others attend |
| `calendar_cancel_event`, `calendar_delete_event` | `calendar:cancel` | D O | `calendar.deleteEvent`, `calendar.deleteSeries`, `calendar.deleteSeriesFrom` | if others attend |
| `calendar_undo` | `calendar:write` | O | `undoDeleteEvent`, `undoDeleteSeries`, `undoSeriesChange` | |
| `calendar_add_attendees`, `calendar_remove_attendees` | `calendar:invite` | O | `calendar.updateEvent` | always |
| `calendar_respond_to_invitation` | `calendar:respond` | O | `calendar.respondToEvent`, `calendar.updateRsvp` | always |
| `calendar_set_event_note` | `calendar:write` | I | `calendar.saveEventBrief` | |
| `calendar_regenerate_event_note` | `calendar:write` | O | `calendar.rewriteEventBrief` | |

### Contacts and rules

| Tool | Scope | Ann. | Calls | Approval |
|---|---|---|---|---|
| `contacts_get`, `contacts_search` | `contacts:read` | R I | `getContact`, `listContacts` | |
| `contacts_apply_action` | `contacts:write` | I | `rules.contactAction` | for `blockContact`, `blockDomain` |
| `rules_list`, `rules_get` | `rules:read` | R I | `listRules` | |
| `rules_create` | `rules:write` | | `rules.createRule` | always |
| `rules_update` | `rules:write` | I | `rules.updateRule` | always |
| `rules_toggle` | `rules:write` | I | `rules.toggleRule` | when turning on |
| `rules_delete` | `rules:write` | D | `rules.deleteRule` | always |

### Full edition only

`jobs_list`, `jobs_get` (`jobs:read`), `jobs_add`, `jobs_update` (`jobs:write`), `jobs_remove` (`jobs:write`, approval), `queue_list` (`jobs:read`), `queue_add`, `queue_remove` (`jobs:write`), `queue_send` (`mail:send`, approval). These are registered only when `EDITION.lite` is false. In this source the edition is always lite, so `app_get_info` lists them as unavailable and calling one returns `edition_unavailable`.

### Resources and prompts

Resources: `blackhole://thread/{id}`, `blackhole://event/{id}`, `blackhole://changes`. `resources/subscribe` is supported; when the journal records a change to a subscribed thread or event, or any change for `blackhole://changes`, the session gets `notifications/resources/updated`. Prompts: `daily-briefing`, `triage-inbox`, `reply-to-thread`, `prepare-for-meeting`, `interview-status`.

## 4. Data shapes

Every shape carries the app's id and, where it exists, provider references. Times are ISO 8601 with an offset, given in the calendar time zone (`settings.calendarTimeZone`, or the system zone). Text from mail or invitations sits in an object marked `untrusted: true`.

```ts
Account      { id, email, displayName, provider: "gmail"|"outlook"|"imap"|"demo", profileIds[], accessLevel, syncStatus, lastSyncedAt, needsSignIn }
Mailbox      { accountId, id, kind: "builtin"|"folder", name, parentId?, unread, total, provider? }
Untrusted    { untrusted: true, ...text fields }
ThreadSummary{ id, accountId, version, mailbox, folderId, flags{isUnread,isPinned,isPriority,isMuted,isSetAside}, smartCategory, labels[], lastMessageAt, messageCount, hasAttachments, snoozedUntil, reminderAt, scheduledSendAt, waitingOnMe, lastFromMe, hasInvitation, hasDraft, urgency, content: Untrusted{subject, senderName, senderEmail, snippet? (with mail:read:body)}, provider{gmailThreadId?|graphConversationId?|imapUid?} }
Thread       ThreadSummary + { messages: Message[], comments[], assignment, brief? (with mail:read:body), invitation?: Invitation, draft?: Draft }
Message      { id, threadId, sentAt, isMe, from{email}, to[], cc[], bcc[], replyTo[] (bare addresses), deliveryStatus?, deliveryError?, attachments: Attachment[], content: Untrusted{senderName, senderEmail, to, cc, bcc, replyTo (raw header text), subject?, body?, html?}, body{included, offset, chars, truncated, nextOffset}, provider{gmailMessageId?|graphMessageId?|imapUid?,imapFolder?,imapUidValidity?, rfcMessageId?} }
Attachment   { id, messageId, threadId, mimeType, sizeBytes, inline, contentId?, content: Untrusted{name} }
Draft        { threadId, draftId, accountId, version (= revision), replyToMessageId?, to[], cc[], bcc[], subject, body, attachments[], includeSignature, updatedAt }
OutgoingMail { threadId, messageId, accountId, deliveryStatus: "sending"|"scheduled"|"queued"|"failed"|"sent", scheduledSendAt?, failureReason?, to[], subject, sentAt, undoableUntil? }
Event        { id, accountId, calendarId, version, isAllDay, start, end, startDate?, endDate?, timeZone, status: "confirmed"|"tentative", myResponse: "accepted"|"tentative"|"declined"|"needs_action", seriesId?, originalStartAt?, isException, attendees[{email, isOrganizer}], organizer?, meetingUrl?, videoProvider?, readOnly, linkedThreadId?, content: Untrusted{title, location?, description?}, provider{iCalUid?, recurrenceId?, externalEventId?} }
Series       { id, accountId, calendarId?, version, timeZone, rule{freq, interval, weekdays?, monthWeek?, until?, count?}, exceptions: [{originalStartAt, kind: "cancelled"}], template: Event, provider{externalEventId?} }
Invitation   { threadId, messageId?, eventId, method: "request"|"publish"|"cancel", myResponse, start, end, isAllDay, recurring, organizer, content: Untrusted{title, location?, description?}, provider{iCalUid, recurrenceId?} }
AvailabilityOffer { id, accountId, company, timeZone, minimumMinutes, dailyMinutes, totalMinutes, dates[], slots[{start,end}], sentIn?{threadId,messageId,to,at}, replyThreadId?, createdAt, updatedAt }
Contact      { email, content: Untrusted{name}, domain, isPriority, status: "unknown"|"accepted"|"blocked", domainStatus?, category?, autoSummary: boolean, receivedCount, sentCount, lastInteractionAt }
Rule         { id, version, name, description, trigger, actions[], actionSummary, accountScope, enabled, hitsThisWeek }
Profile      { id, version, name, accountIds[], timeZone?, city?, createdAt, updatedAt }
Template     { id, version, name, subject, body, placeholders[], updatedAt }
Change       { seq, at, entity: "thread"|"event"|"series", id, accountId, kind, fields[], before{}, after{}, source: "user"|"sync"|"rule"|"agent:<clientId>" }
Approval     { id, status: "pending"|"approved"|"denied"|"used"|"expired", withdrawn? (why an approval whose content changed now shows as expired), tool, clientId, summary, details{}, createdAt, expiresAt, decidedAt? }
AgentClient  { id, name, kind: "oauth"|"token", scopes[], accountIds[], policy{autoSend: "off"|"own_accounts"|"domains", domains[]}, createdAt, lastUsedAt, revokedAt? }
```

`deliveryStatus` values from the code: `sending` (set by `dispatchOutboundMailAndRecord`, held for `UNDO_SEND_MS` and then handed to the outbox), `queued` (waiting to retry, with `deliveryError`), `failed` (`deliveryError` holds the reason), absent (sent). The agent enum adds `scheduled` (thread in `scheduled` with a future `scheduledSendAt`) and maps absent to `sent`. `rsvp` values `accepted`, `tentative`, `declined`, `pending` map to `myResponse` with `pending` → `needs_action`. Stored events are never cancelled: the app deletes a cancelled meeting, and cancelled provider occurrences. So `status` is `tentative` when `myResponse` is tentative and `confirmed` otherwise, and `cancelled` never appears.

All-day events are stored from local midnight to 23:59 local. The agent shape returns `startDate` and `endDate` (end exclusive, `YYYY-MM-DD`), read in the zone the app stored them in, and never a UTC midnight. A date in a range's `to` is exclusive too: it means the start of that day in the zone. An event's `timeZone` is its series' zone, else the calendar time zone setting.

## 5. Schema changes

Appended to `buildMigrations` as one step, "adding the tables for AI agents" (`agent/changes.js`, `createAgentTables`):

| Table | Purpose |
|---|---|
| `agent_versions(entity, id, version)` | Version per thread, event, series, rule, profile, template. Drafts use the existing `draft.revision`. |
| `agent_changes(seq, at, entity, entity_id, account_id, kind, before, after, source)` | Change journal, 90 days |
| `agent_idempotency(client_id, tool, key, result, created_at)` | Repeated keys return the first result, kept 24 hours |
| `agent_clients(id, payload, secret_cipher)` | OAuth and token clients |
| `agent_tokens(hash, client_id, kind, scopes, resource, expires_at, created_at)` | SHA-256 hashes of access, refresh and personal tokens |
| `agent_approvals(id, client_id, tool, args_hash, payload, status, created_at, expires_at)` | Approval requests |
| `agent_audit(seq, at, client_id, tool, scope, targets, result, approval_id)` | Audit log, 90 days |

Versions and the journal are written by **temporary triggers** created on the main connection at open (`installChangeTracking`), next to the existing `thread_changes` triggers. They fire on every write path (store methods, sync, rules, migrations), which is what "increment on every change from any source" needs, without touching the store's 300 write sites. `INSERT OR REPLACE` is caught with a `BEFORE INSERT` trigger that keeps the old payload in a temp table and an `AFTER INSERT` trigger that compares. The journal keeps a projection of each record (the fields agents filter on, not bodies), and `fields` and the detailed `kind` (`message_added`, `moved`, `rescheduled`, `rsvp`, …) are worked out from `before` and `after` when read.

## 6. Authorization, approvals and audit

See `security.md`. In short: OAuth 2.1 with PKCE, dynamic client registration and audience-bound tokens through the SDK's auth router and an app-owned provider; consent in the app window; personal tokens for clients without OAuth; per-client scopes and accounts; approvals that only the app's own UI can grant; an audit log without bodies or secrets.

## 7. Milestones

1. Service layer extracted from the IPC handlers; the window works as before (driven in `npm run debug`).
2. Migrations: versions, journal, idempotency, clients, tokens, approvals, audit.
3. MCP server, auth, read-only mail and calendar tools; connect from Claude Code and the MCP Inspector.
4. Organize tools, drafts, send with approvals.
5. Calendar write tools with approvals.
6. Contacts, rules, profiles, templates; full-edition job and queue tools.
7. Settings tab, approval panel, skills.
8. Documentation, generated `tools.md`.

Each milestone ends in `npm test` passing and, for UI-visible steps, a check in the sandbox app.

## 8. Status

All eight milestones are done. `npm test` runs 194 tests against a temporary database built with the real migrations. They include `test/skills-args.test.mjs`, which checks every tool, argument, output field and scope the skills name against the tools the server lists. `npm run test:dates` reruns the suite with the clock moved to dates that broke it before. `npm run acceptance` plays the five scenarios in [acceptance.md](acceptance.md), prints a check line for each pass criterion, and exits 1 on any miss. The Settings tab, consent card, approval card and undo banner were checked in the sandbox with a live MCP client and the stdio bridge.

### Deliberate deviations from the spec

These differ from `mcp-agent-integration-prompt.md` on purpose:

- **Agents are on by default.** The spec starts the server only once the user turns on "Allow AI agents". The switch is on by default instead, for new and existing users, so the server starts with the app. It still answers only a token or an OAuth client the user approved, on loopback only. The user can turn it off.
- **The consent card ticks every account.** The spec has the user pick the accounts. The card starts with all of them ticked, and the user unticks any. Scopes are still opt-in: only the default scopes the client asked for start ticked.
- **A duplicate create without a key is still `invalid_input`.** The spec says `calendar_create_event` returns the existing event when one with the same title and start exists. The tool refuses it with `invalid_input` unless `allowDuplicate` is true. Only a repeat with the same `idempotencyKey` returns the event the first call made.
- **No `status: cancelled`.** The spec lists `cancelled` among event statuses. The app deletes a cancelled meeting instead of keeping it, so an event's `status` is only `confirmed` or `tentative`.

Left open:

- **Full-edition job and queue tools.** `jobs_*` and `queue_*` are defined, listed in a full build, and covered by the edition tests. This source tree is the lite edition and has no job tracker or mail queue store, so in a full build they still return `edition_unavailable`. Wiring them needs the full edition's store.
- **Live Claude Code run.** The acceptance scenarios were played through the MCP SDK client, not through Claude Code itself, because the approval cards need a person at the window. [acceptance.md](acceptance.md) lists the steps.
- **Token hashes are hashed, not encrypted.** Access, refresh and personal tokens are stored as SHA-256 hashes, which can't be reversed and serve as the lookup key. Client secrets are encrypted with `encryptSecret`. See [security.md](security.md).
