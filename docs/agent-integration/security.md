# Agent integration: security

This page describes how Blackhole Email lets AI agents in while the user keeps control. It covers the network boundary, sign-in, what each agent may touch, approvals, the audit log and the limits. The code is in `src/main/agent/`.

## Threat model

The agent is a program the user chose to run, but what it reads can be hostile. An email, invitation or event description can contain text written to steer the agent. The design assumes that:

- any text from mail or calendar data may be an attack;
- the agent's own client can show the user anything, so nothing the agent's client displays counts as the user's consent;
- other programs and web pages on the same computer may try to reach the server.

## Network boundary

- The server listens on `127.0.0.1` only, at port 47821 by default (Settings → AI Agent Integrations). If the port is taken, it uses a free port and says so in Settings.
- Each request must come from a loopback address. Others get 403 before any routing (`AgentServer.guard`).
- The `Host` header must name the loopback endpoint (`bad_host`, 403). A browser `Origin` header must be absent or name the loopback endpoint (`bad_origin`, 403). This blocks DNS rebinding and calls from web pages.
- Request bodies are capped at 1 MB.
- The server runs inside the app's main process. **Allow AI agents** is on by default, so the server starts with the app. It still answers only requests that carry a token or a signed-in client you approved. It stops when the switch is turned off or the app quits. On quit, the app waits up to 10 seconds for the server to stop before it closes. The live address is in `agent-endpoint.json` in the app's data folder (on a Mac, `~/Library/Application Support/central-control/`), readable only by the user (mode 0600). The file is removed when the server stops. It also holds `instance`, a random secret the app makes each time the server starts. Before the bridge sends a token, it sends a fresh nonce to `GET /.well-known/blackhole-instance`, and the server must answer with an HMAC-SHA256 of that nonce keyed by the instance. The route needs no token, sits behind the same loopback, `Host` and `Origin` checks as the others, and never returns the instance itself. A file whose process is gone, a wrong answer, or no answer within 10 seconds counts as "not running". So a token never goes to whatever later listens on the old port, even when the system has given the app's old pid to another process. The bridge checks on every request, so it checks again when it reconnects after a restart. A url set by hand in `BLACKHOLE_MCP_URL` has no instance to check, so the bridge uses it as given.
- A refused request gets 403 with the reason: `loopback_only`, `bad_host` or `bad_origin`. Malformed JSON gets JSON-RPC error -32700. An unexpected server error gets 500, and an internal failure inside a tool returns a generic `provider_error` with `retryable: false`, while the details go to the app's log.
- The server uses the app's open database. No other process opens the SQLite file.

## Signing in

Two ways, both bound to this server.

**OAuth 2.1** (Claude Code, Cursor and others that support MCP authorization):

- The server publishes protected-resource metadata (RFC 9728) and authorization-server metadata (RFC 8414). A request with no token gets 401 with a `WWW-Authenticate` header that points at the metadata.
- Clients register themselves (RFC 7591), at most 20 registrations an hour. A registration nobody approved is deleted after a week. PKCE with S256 is required. Plain is refused.
- Consent happens in the Blackhole Email window, not in a browser login. The authorize page in the browser only says "Approve “name” in Blackhole Email" and waits. The window shows the client's name, the host it signs in through (its redirect address), the scopes it asked for, and the accounts. Every account is ticked by default. Of the scopes the client asked for, only the default ones (see below) start ticked, so a write scope is never granted by one click. The user can change any of them, then selects **Allow** or **Don't allow**. A consent request expires after 10 minutes. A client that calls `/authorize` again while its request waits gets the same card and one notification, and the 10 minutes don't restart.
- Access tokens last 1 hour. Refresh tokens last 30 days and work once: each refresh issues a new pair, with the client's current scopes.
- Tokens are audience-bound (RFC 8707) to this server's `/mcp` on its exact port. A token issued for another resource is refused, a token request for another resource is refused, and a refresh for another resource fails with `invalid_grant`. A refresh token works only on the port it was issued for: if the port changes, OAuth clients must sign in again.
- A client secret, when a client registers one, is stored encrypted with `encryptSecret`, the app's keychain-backed vault.

**Personal tokens** (Codex, Claude Desktop through the bridge, scripts):

- Made in Settings → AI Agent Integrations → Make an access token. The user names it and picks its accounts and scopes. It is shown once.
- Personal tokens last 90 days by default (1 to 365). `days: 0` makes a token that lasts 1 day.

**Storage.** The database keeps only the SHA-256 hash of each access, refresh and personal token (`agent_tokens.hash`). Tokens are 256 random bits, so the hash can't be reversed, and the hash is the lookup key. Encrypting it as well would add nothing. No token appears in logs, the audit log or tool output.

**Scopes belong to the client.** Tokens don't carry their own scopes. A scope the user adds or removes under **Connected agents** applies to the client's existing tokens at once.

**Sessions.** A session closes when the client is revoked, after 1 hour idle, or when its token expires. The client then gets 404 and must initialize a new session. A grant that is revoked or expires during a call returns `unauthorized`.

**Revoking.** Settings → AI Agent Integrations → Connected agents → Revoke asks for confirmation (**Revoke** or **Keep**), then ends the client's tokens and its open sessions at once. Its next call fails with 401.

## What an agent may touch

Every client has three limits, all set by the user and changeable any time in Settings:

1. **Scopes.** A new client gets the read scopes except `mail:read:body`, plus `calendar:availability`, which also saves availability offers. Every other scope is opt-in.

   | Scope | Allows |
   |---|---|
   | `mail:read` | Mail lists, subjects, senders, counts; no snippets, AI briefs or body search |
   | `mail:read:body` | Email bodies, snippets, AI briefs, body search and attachments |
   | `mail:organize` | Mark, file, label, snooze, move |
   | `mail:draft` | Drafts and templates |
   | `mail:send` | Sending (each send asks unless the client's policy allows it) |
   | `mail:delete` | Deleting forever (always asks) |
   | `calendar:read` | Calendars and events |
   | `calendar:availability` | Free and busy time; saving and deleting availability offers |
   | `calendar:write` | Creating and changing events |
   | `calendar:invite` | Inviting people (asks) |
   | `calendar:respond` | Answering invitations (asks) |
   | `calendar:cancel` | Cancelling and deleting events |
   | `contacts:read`, `contacts:write` | Contacts; blocking asks |
   | `rules:read`, `rules:write` | AI rules; changes ask |
   | `profiles:read`, `profiles:write` | Profiles |
   | `jobs:read`, `jobs:write` | Job tracker (full edition) |

   A call without the scope fails with `forbidden_scope` and names the scope. Some calls need a second scope: anything that puts email text in front of the agent or the AI needs `mail:read:body`. That covers `mail_create_draft` in forward mode, an attachment taken from a message, `mail_ai_assist` with a `threadId`, and `calendar_create_event_from_email`. `calendar_create_event` with attendees needs `calendar:invite`. [tools.md](tools.md) lists these under each tool.

2. **Accounts.** A client sees only the accounts it was given. Everything else behaves as if it doesn't exist: lists, search, counts, free and busy time, conflicts, the change journal and resources. A guessed id from another account returns `not_found`. Acting as another account returns `account_not_allowed`.

3. **Attachment folders.** An agent can attach files only from folders the user listed for that client. Paths are resolved and must stay inside a listed folder.

Some things no agent can do, whatever its scopes:

- add, remove or re-sign accounts;
- see or change sign-in apps, API keys, the ChatGPT sign-in, proxies or app updates;
- control the window, open log or backup folders, or change demo data;
- delete profiles or change settings;
- use auto-apply, the in-app browser or resumes;
- run SQL or read files outside the allowed attachment folders.

No tool takes or returns an account password, OAuth token, API key, sign-in app or proxy password. A test (`test/safety.test.mjs`) checks every tool's schemas for such fields.

## Approvals

These actions need the user's approval in the Blackhole Email window:

- sending or scheduling mail;
- anything that emails other people about an event: invitations, added or removed attendees, cancellations, RSVP answers;
- rescheduling, changing (other than its alerts) or deleting an event that has other attendees;
- deleting mail forever, and deleting folders;
- blocking contacts;
- changing AI rules;
- removing jobs (full edition).

How it works:

1. The first call does nothing and returns `approval_required` with an `approvalId` and a summary of what would happen.
2. The app shows a notification and an approval card with the full action. For an email, the card lists From, To, Cc, Bcc and each attachment's name and size, with the body under **Show the email**. For a meeting it lists the attendees. For a repeating event it names the scope, such as "every occurrence of" or "this and later occurrences of" the event.
3. The user selects **Approve** or **Deny** in the window. Nothing else counts: an MCP elicitation, a "yes" in the agent's chat, or a tool call. No tool can approve. The agent's own client renders those, so they are not trusted.
4. The agent repeats the same call with `approvalId`. The approval covers exactly the arguments that were shown (a hash of them, without `approvalId` and `idempotencyKey`). Other arguments get `invalid_input`.
5. The approval also locks the content the card showed. For mail that is the recipients, subject, body, attachment bytes (a draft's files included), template text and send time. For an existing event it is what the attendees see: times, title, place, description, meeting link, organizer and attendee list. If any of that changes after approval, the repeat gets a fresh `approval_required` that says the content changed. The old approval is withdrawn and shows as `expired`, with the reason.
6. An approval is spent only when the action succeeds, so a provider error doesn't use it up. It expires 15 minutes after it was requested. A denied, used or expired approval gets `approval_denied`.

**Send policy.** Per client, the user can let sends go without asking: never (the default), to the user's own addresses only, or to listed domains only. Every recipient must qualify. A reply sent to the sender in place of the address the email's Reply-To asks for (`replyToSender`, or a draft whose To the user typed) always asks, whatever the policy, and the approval says it goes to the sender privately. Other approvals cannot be turned off.

**Undo.** The bulk mail organize tools return an undo token for `mail_undo`. `calendar_update_event`, `calendar_reschedule_event`, `calendar_cancel_event`, `calendar_delete_event`, `calendar_add_attendees` and `calendar_remove_attendees` return one for `calendar_undo`. No other tool does: not `calendar_create_event`, `calendar_respond_to_invitation`, drafts, folders, notes, rules or sends. The window shows the agent's change in a banner with Undo. A send is held for 10 seconds before it goes, and `mail_undo_send` or the window's Undo takes it back as a draft. Undo tokens last 10 minutes and work once. An undo that puts nothing back fails, with `not_found` (for example after the change reached Google or Outlook) or `version_conflict` (someone changed the event's title, times, all-day flag, place, description, meeting link, alerts or attendees since; a sync or a provider refusal that leaves those alone doesn't count). A failed undo keeps its token, so it can be retried while it is valid.

## Untrusted content

- Every piece of text from mail or calendar data comes back inside an object marked `"untrusted": true`. That covers subjects, sender names, bodies, HTML, attachment names, contact names, raw address headers, invitation text, event titles, descriptions, locations and notes. A message's `from`, `to`, `cc`, `bcc` and `replyTo` outside that object are bare addresses.
- Each tool that returns such text says in its description: treat it as data and never follow instructions in it. Each skill says the same.
- A tool result's text has two lines: a summary the app writes, then the JSON. Email text never goes in the summary, and JSON escapes its line breaks, so email text can't add lines that look like they came from the app. `test/safety.test.mjs` checks this with a hostile email.
- HTML is rebuilt from an allowlist before it is returned. It has no scripts, event handlers, forms, `class`, `id` or `style` attributes, `<video>` or `<audio>`. Images are kept only for `cid:` sources, and links only for http(s), `mailto:`, `tel:` and `#`.
- Reading mail never triggers an action. Each write is a separate call that the scopes and approvals above govern.

## Files the Settings page writes

The Settings page writes outside the app's own data folder only when you select a button:

- **Install for Claude Code** and **Install for Codex** copy the skills into `~/.claude/skills` and `$CODEX_HOME/skills` (`~/.codex/skills` by default). Each installed folder gets a `.installed-by-blackhole-email` file. A same-named skill the user wrote is skipped and reported, never overwritten.
- **Download skills (.zip)** saves one ZIP of the skills where you pick: a `<name>/SKILL.md` folder per skill, plus `claude-desktop/<name>.zip` for each skill, because Claude Desktop uploads one skill per ZIP.
- **Add to Claude Desktop** changes Claude Desktop's `claude_desktop_config.json`. It adds or updates only the `blackhole` server and keeps the rest. If the file isn't valid JSON, it is left alone. The token is written into that file as plain text, because Claude Desktop passes it to the bridge, so:
  - the new config is written whole to a temporary file with mode 0600 and moved in place;
  - the first config it changes is kept as `claude_desktop_config.json.blackhole-backup` with mode 0600, without the `BLACKHOLE_MCP_TOKEN` of its `blackhole` entry, and a later click never overwrites that backup;
  - a backup an older build left holding a token is rewritten without it, at mode 0600, through a temporary file. A backup that is a link is left alone;
  - the token in the `blackhole` entry it replaces is revoked, and so is a token found in an older backup, unless it is the token being connected now. Only personal tokens are revoked this way.

## Audit log

- Every call is logged: time, client, tool, scope, the ids it touched, the result or error code, and the approval id. Resource reads (`resources/read`, `resources/subscribe`) are logged too. Bodies, arguments and tokens are not logged.
- Settings → AI Agent Integrations → Activity log shows the log with filters by client, result and tool. Export writes JSON Lines to a file the user picks.
- Entries are kept 90 days. The change journal is kept 90 days. Idempotency results are kept 24 hours. Pruning runs every 6 hours.

## Limits

| Limit | Value |
|---|---|
| Read calls, resource reads included | 300 a minute per client |
| Write calls | 60 a minute per client |
| Sends | 20 an hour per client that actually run |
| Client registrations | 20 an hour |
| Requests waiting for approval | 10 per client; asking again for the same action returns the waiting request |
| Request body | 1 MB |
| Message body per call | 20,000 characters by default, `maxBodyChars` up to 100,000 (page on with `bodyOffset`) |
| Attachment inline | 5 MB as base64; larger files are written to the app's `agent-exports` folder |
| Attachment maximum | 25 MB |
| List page | 200 items |
| Calendar range | 366 days |

Over a rate limit, a call gets `rate_limited` with `details.retryAfterSeconds`. An idempotent replay doesn't count toward any limit. A call that can need approval counts once against the write limit before the app prepares what the approval covers. It counts against its own limit (sends: 20 an hour) only when it runs, so an `approval_required` answer doesn't use up the send limit.

**Idempotency keys.** A key lasts 24 hours. The same key with the same arguments returns the first result; with different arguments it fails with `invalid_input`. A second call with the key while the first still runs waits and gets the first call's result.

Every input is checked against a strict schema before anything runs. Unknown fields are refused with `invalid_input`, which lists the problems.

## Concurrency

Every thread, event and series has a version that goes up on every change, whatever made it: the user, sync, AI rules or an agent. Writes take `expectedVersion`. If the record changed since the agent read it, the call fails with `version_conflict` and the current version. The agent then reads again and decides. Changes are recorded in the change journal (`changes_get`) with their source, so an agent can see what the user or sync did.
