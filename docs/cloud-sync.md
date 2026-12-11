# Cloud sync

Devices signed in to the same main account share small encrypted records through Blackhole cloud. The server stores ciphertext only. Code is in `src/main/cloud-sync/`.

## Parts

| File | Job |
| --- | --- |
| `record.js` | Record keys, encrypt, decrypt. Two keys come from the backup key by HKDF-SHA256. |
| `kinds.js` | The registry. `KINDS` lists every kind; adding a kind means adding one entry there. |
| `tracker.js` | Local tables `sync_dirty`, `sync_records`, `sync_meta` and the triggers that fill `sync_dirty`. They are made at run time, never in the app's migrations. |
| `engine.js` | Download, merge, upload, states, timers. |
| `merge.js` | `merge.firstWins` and `merge.newest`. Kind files import it from here, never from `kinds.js` (a kind file that imports `kinds.js` makes a cycle). |
| `clock.js` | Per-field times for items whose fields change on their own (`readClocks`, `writeClocks`, `mergeByField`). Stored in `sync_clocks`. |
| `accounts.js` | Account ids differ between devices (`acc-<connector>-<address>`, with a hash suffix when two addresses collide), so a synced item names an account by its lower-case address. Also keeps `sync_accounts`: what a person did to a mailbox here, and `sync_away`: what an item says of mailboxes this device does not have. |
| `waking.js` | Decides when a due snooze or reminder may wake, and whether the mail provider is told. |
| `secrets.js` | Opens and seals secrets before a step, because `read` and `apply` can't wait. |
| `removal.js` | Removes a mailbox a person asked to remove. |
| `scope.js` | Lists of mailboxes inside an item (a rule's scope, the Craigslist accounts): ids here, addresses in the record. |
| `ai-ids.js` | The ids that name one email or one event note on every device, and how long shared AI answers are kept. |
| `ai-once.js` | Sits between the AI and what asks it, so each email is asked about once. |
| `payload-kind.js` | Builds a kind for a table whose rows hold a JSON `payload` (templates, rules, profiles, details, contacts, events). |
| `kinds/` | One file per kind. Each exports a plain definition; `kinds.js` lists them. |

## Defining a kind

```js
defineKind({
  kind: "ai-result",
  version: 1,
  sources: [{ table: "threads", id: (row) => `${row}.id`, columns: ["payload"] }],
  ids: (db) => [...],
  read: (db, id) => fields | null | undefined,
  apply: (db, id, fields) => {},
  remove: (db, id) => {},
  merge: merge.firstWins
})
```

- `sources` are the tables whose writes may change the item. `id` gives the SQL for the item id from `NEW` or `OLD`; an id that is `NULL` marks nothing. `fanOut(row)` replaces `id` with a query returning many ids. `columns` limits an update trigger. `when(row)` limits inserts and deletes to rows that matter, `changed(old, new)` limits updates, and the kind's `triggers` (`{ on, run }`, optional) are SQL triggers of its own.
- `ids` lists every local item. It runs once per kind version, to upload what exists, and for the delete guard. `fill(db)`, when a kind has one, runs just before that first listing and gathers past work.
- `read` returns the fields to sync. `null` means the item is gone (a delete if this device synced it before). `undefined` means there is nothing to sync now, which is neither an upload nor a delete.
- `apply` and `remove` write a remote change locally. They run inside a transaction, so their writes never go back to the cloud. `apply` returns `false` when the item can't be written yet (a conversation this device hasn't downloaded). The engine keeps the record in `sync_waiting`, records the local state as synced so nothing is sent back, and tries again after each download. A record whose `apply` throws waits the same way, and the status says so until it applies.
- `ready(db, ids)`, optional, picks the waiting ids whose item can be written now, without opening a record. The rest are left alone. Without it every waiting record of the kind is tried. Waiting and downloaded records are handled 100 at a time, and changes to send are read 25 at a time, with a pause between, so the window keeps answering.
- `merge(local, remote)` gets `{ fields, at, by }` for each side and returns the fields the item becomes. `merge.firstWins` keeps the cloud's copy. `merge.newest` keeps the later `at`.
- `secret: true` marks a kind that holds secrets. It adds `ciphers(db)` (every sealed secret it may read) and `secrets(fields)` (every secret it may write). The engine opens and seals these first; `plainSecret` and `sealedSecret` then answer at once, and a step whose secret changed meanwhile is rolled back and run again. `identity(fields)` picks the part that decides whether an item changed.
- `untouched(db, id)`, optional, says that an item is one the app made and the person never changed. It isn't sent until it is edited or deleted, and one the cloud has deleted is removed even in the first merge.
- A field the record doesn't hold (an older version of the app sent it) keeps its value here. `account` leaves out a calendar color that was cleared, so for those two a missing field means cleared.
- `quiet: true` means that what `apply` changes in other kinds isn't a local edit.
- Raise `version` when `read` changes shape. The kind is then scanned and uploaded again.

## Rules

- The delete of a person's item travels as an encrypted record whose fields are `{ deleted: true }`, so the server can't forge one. A record the server itself marks deleted is obeyed only for `ai-result` and `event-note`, which are caches; for any other kind the device keeps its copy and sends it again.
- A delete is sent only for an item this device synced before. A kind whose local items are empty while more than 5 synced items are known sends no deletes.
- A local edit made while the other device deleted the item survives and is sent again.
- A record that does not open, or has a kind this version does not know, is skipped. A new kind makes the device read the vault again from the start.
- Only the server can say that it has no sync (`saysNoSync` in `cloud-backup/vault-client.js`): a 503 with the code `SYNC_DISABLED`, or a 404 without the server's JSON error from a server that never answered sync before. The app then works as it did before sync: state `unsupported`, retried every 30 minutes. Sync, snoozes and the AI all go by that state.
- Any other 404 or 503 comes from something in between and is an outage, like a 500 or no network: state `offline`, retried every minute. `holdAiMs()` is 10 minutes at most, and only in an outage of a server that has answered before.
- **Requests.** The server allows 600 an hour per device. The engine counts its own and spaces automatic syncs by how many it made in the last hour: 5 seconds up to 60, 20 seconds up to 150, then 1, 2 and 4 minutes from 150, 300 and 450. A shared AI answer waits for the next routine sync; a person's edit is sent after 5 quiet seconds, or when the spacing allows.
- **429.** A short Retry-After (30 seconds or less) is a busy vault: tried again soon, not shown as offline. A long one is the hourly limit: nothing is sent until it ends, and mail is sorted without the other devices.
- **Full vault.** An item refused with `vault-full` stays queued and is tried again after 30 minutes, after this device has deleted something there, or on "Sync now". Everything that fits is still sent, and a person's items are sent before shared AI answers. The state is `full` meanwhile.
- **A conflict without the record** means it is downloaded. A shared AI answer that still can't be opened is replaced by this device's own.

## One key for a vault

Every device of a vault uses the same key, so all of them can open its backup and its records.

- A device makes a new key only for a vault with no backup and no records.
- It sends no record before the vault holds a first full backup. Two devices turned on at the same moment each make a key and a first backup; the server accepts one. The other device checks its key against that backup, gives its own key up when it doesn't open it, turns sync off and asks for the recovery key.
- A key from the app folder or typed in is checked against the backup, or a record when there is no backup, before it is used. A new key goes to the app folder only after the first backup was tried and no other device's was there.
- The backup device keeps the hash of the last backup it sent (`lastSentSha256`). When the answer was lost, it knows its own backup in the cloud by it and stays the backup device.

## Turning sync off and on

Turning sync off, or "Sign in again", keeps the sync tables and their triggers when the cloud copy is kept, so what changes meanwhile is still noted. When sync is on again the device downloads what it missed and sends what changed, and the newest change wins as usual: it is not a first merge. The tables are dropped only with "Delete the cloud copy", for another vault, or by a restore.

A mailbox removed while sync is off leaves this device only, as its confirmation says. One removed while signed out of sync (sync is still on) leaves the others at the next sign-in.

"Sign out of all accounts" turns sync off on that device first, at once and without waiting for the server, and keeps the cloud copy. No mailbox another device adds later arrives there.

## Conversation state

Kind `conversation` syncs labels, a category the person chose, mute, set aside, snooze, reminder, comments and assignment. Drafts, scheduled sends and everything the mail providers sync stay out.

- The id is `<account address>|<provider thread id>` for Gmail (`gm-thr-`) and Outlook (`ms-thr-`) conversations. IMAP conversation ids depend on which message a device saw first, so those conversations don't sync.
- Each field has its own time (`t` in the record). The newest wins per field; a tie goes to the larger value, so both devices pick the same one.
- A conversation with no state and no history sends nothing. Deleting a conversation never sends a delete.
- `sync_clocks` also keeps each field's last value. A conversation that leaves this device (its account signed out, old mail cleared away) and comes back blank gets those values and their times back before it is read, so a blank copy is never sent. A label or comment it already gained since is added to them. `keepState` brings the values up to date just before the conversation leaves, so what the person cleared until then, also offline or with sync off, stays cleared.
- A snooze or reminder that is already due isn't put back. Its row is marked `missed`: this device shows nothing and tells the mail provider nothing, and `read` goes on giving the old time, so a device that still has the conversation wakes it.
- Each `sync_clocks` row says where its value came from: `mark` is `cloud`, empty for this device, `missed` (above) or `woken` (below).
- A snooze applies only from a mailbox it can come from, and a cleared snooze puts the conversation back where the provider has it.

## Due snoozes and reminders

With sync on, a due snooze or reminder wakes only after a download that began after it came due, since the app started or the computer woke up. Another device may have dealt with it meanwhile. One that has to wait asks for a download at once.

- When no download succeeds for 10 minutes it wakes anyway. If this device set it, that is a normal wake. If it came from the cloud, it wakes on this device only: nothing goes to the mail provider, the row is marked `woken`, and `read` goes on giving the old time, so the other devices hear nothing.
- The next download settles a `woken` row. If another device woke it, changed it or cleared it, that stands here too. If none did, this device now tells the provider and the cloud.
- A wake is not something a person did, so it counts as made right after the snooze was set (the old time with `~` behind it). Anything a person did since wins.
- With sync off, or a server without sync, everything wakes at once, as it did before sync. A device that is signed out does so for what was set on it.

## Settings

Kind `setting`, one record per setting, the newest change wins. Only settings the person chose count: a value equal to the app's default that this device never synced is not an edit, so a device that never touched a setting never overwrites another device's choice. `SYNCED_SETTINGS` and `DEVICE_SETTINGS` in `kinds/setting.js` list every key `createDefaultSettings` makes; a key in neither stays on the device.

| Stays on the device | Why |
| --- | --- |
| text size, notifications (and which accounts), close button, badge, auto-update | The plan's list of device choices. |
| Ollama address and options, AI sorting, event notes | The plan's list, and the same switch for event notes. |
| AI provider, model, effort and the provider picked for each job step | They name an API key or a local model that is not synced. |
| saved-key flags, last-used account | They say what is on this device. The keys sync as `saved-key`. |
| mail kept, calendar time zone, send and apply pacing, auto-apply switches | Depend on the disk, the place or the machine, or can send mail. |

The main account, the default sender and the Craigslist accounts travel as addresses. An empty main account is never sent. A Craigslist account this device does not have stays in the list as its address.

## Accounts and sign-ins

| Kind | What travels | What stays on the device |
| --- | --- | --- |
| `account` | name, colours, signature, access level, calendar choices, AI start date; id is `provider|address` | local id, sync state, unread count |
| `sign-in` | the password or refresh token, and when a person signed in | access tokens, every renewal |
| `proxy` | the proxy; which one is the main proxy is an item of its own, id `main`, so the newest choice wins | its last check |
| `saved-key` | AI and Maps keys, the Google key and Microsoft app | the ChatGPT sign-in, which changes at each renewal |
| `applicant-password`, `employer-sign-in` | the password, by profile and address | a password still being set on an employer's site |

**Removing.** Only a person's press removes a mailbox on another device. `removeOnRequest` marks it `removed` in the same transaction, and `read` then gives `{ removed: true }`. A missing account without that mark sends nothing, so an emptied, rebuilt or restored database removes nothing. The removal is an encrypted record: a record the server only marks deleted removes no account.

| Mark | Meaning |
| --- | --- |
| `removed` | Removed here by a person. Sent to the other devices, if this device had synced it. |
| `gone` | Removed on this device only: the main account, any account while sync is off, or Sign out of all accounts. It isn't sent, and the cloud doesn't put it back. |
| `left` | Removed elsewhere, and so here too. |
| `kept` | Removed elsewhere but kept here until the person removes it here: it is this device's main account, this device joined with it, or mail or an invitation was waiting to go out from it. It isn't sent, and its saved passwords stay. |

**Mail waiting here.** A mailbox with any row in the outbox, or a scheduled email, is the device's own business (`holdsMail`): an access level raised elsewhere isn't raised here, and a sign-in made elsewhere isn't used. The person signs in or presses here. A removal elsewhere leaves it only for mail, an invitation or a calendar change (`holdsUnsent`); a conversation waiting to be marked read, moved or deleted doesn't count.

Changes to accounts are sent first, so another device knows that a mailbox was removed before the deletes of its passwords reach it.

Signing in to the mailbox again clears the mark. When a removal and an edit meet, the newer one wins.

**Sign-ins.** A sign-in is known by the time a person made it. A renewal doesn't change that time, so it is never sent. A new sign-in is always later than every one this device has seen for the mailbox (`noteSeen`), so one made by a device whose clock is ahead doesn't block it. A sign-in that works here is never replaced: a newer one waits in `sync_waiting`, and is used when the account needs sign-in. One that ended is never sent. The server never sees one, and neither do logs, errors, the window or the sync tables: what waits is kept as the encrypted record, and hashes of secret kinds are keyed with the record key.

A mailbox added this way gets the account first, with `needsSignIn`, then its sign-in, then its first sync.

## Restoring

"Restore from Blackhole cloud" puts the backup back, then reads the records. `adoptRestored` first records every restored item as synced, with version 0, so none counts as a local edit and records newer than the backup win. After the first download, items the cloud has never heard of are sent as new; with no records yet (a backup made by 0.1.2) that is all of them. Without sync on the server the restore is the backup alone, and this waits until sync is there.

## First merge

The first time a device syncs a kind, its copy of an item both sides have loses to the cloud's copy, and items on one side only are kept. One the cloud has deleted is kept too, but isn't sent. Before the first download of an unmerged kind is applied, the engine calls `onFirstMerge`; the service saves a copy of the database (`blackhole-email-before-sync-<time>.sqlite` beside the daily backups) and keeps `{ at, backupFile }` as `sync.firstMerge` until `dismissFirstMerge()`. A failed backup stops the cycle, so nothing is merged without it. An empty cloud needs no backup. After a cycle that downloads and uploads without error the kinds count as merged, and the newest change wins from then on. A vault that was reset on the server does not repeat the first merge, and a device signed in to another account starts over.

## Profiles, templates, rules, job data, contacts, events

| Kind | What travels | What stays on the device |
| --- | --- | --- |
| `template` | the whole template | |
| `rule` | the rule, its accounts as addresses | hit count, the rule's AI provider, a starter rule nobody edited |
| `profile` | the profile, its accounts as addresses, also those of mailboxes this device doesn't have | export folder (a path), cached weather |
| `applicant-details` | the answers, mailboxes keyed by address | passwords, the resume file's name |
| `job` | the job's fields; id is `profile|address|url key` | the local id, "resume made" (a file here) |
| `contact` | category and priority, only for a contact that has a category | counts and names; mail rebuilds the contact |
| `event` | events made in the app for an account with no provider calendar | linked conversation; invite copies, provider events and repeating events |

- A deleted item is synced as a delete only when this device synced it before. A row that is gone from an emptied table is never a delete (see the guard above).
- A rule never waits for a mailbox and never loses one. An address this device has no mailbox for stays in the rule's scope as it is, where it matches nothing, so a rule for a removed mailbox alone watches no mail. When a mailbox leaves, a trigger on `accounts` swaps its id for its address (`scope.js`). When it is added, `nameAgain` swaps it back, also where the sync tables are gone. An empty scope would mean every mailbox.
- Removing a mailbox drops the unsent changes to the events made in the app for it, so the removal isn't taken for deleting them.
- Any other item that names an account, a profile or a contact this device does not have waits (`apply` returns `false`) and is applied once it exists. Applicant details and jobs also wait for their profile, because the app removes details whose profile is missing at start, and that removal would otherwise be sent as a delete.
- A profile or applicant details never wait for a mailbox. The device applies the rest and keeps what it can't place in `sync_away`, by address, and `read` adds it back, so its own edits never strip an address from the record. When that mailbox is added here, `nameAgain` puts it in the item.
- Account ids are `acc-<connector>-<address>` with a hash suffix when two addresses collide, so the same mailbox can have different ids on two devices. Items carry the lower-case address instead.

## Running the AI once

`ai-once.js` sits between `AiSortingWorker.drain` (and the event note writer) and the AI. Its kinds are `ai-result` (one per email) and `event-note` (one per note); each keeps its rows in a table of its own, `ai_shared_results` and `ai_shared_notes`, made with the other tables of the app (they are not sync's tables and not migrations).

- **Id.** An email is the account address plus `gm-msg-…` or `ms-msg-…`. An IMAP email is the address, the Message-ID header, the sender's address and the date, so a sender who reuses a Message-ID names another email. An email with no id is analysed on each device. A note is a hash of what its event says, with the account's address instead of its local id.
- **Before the AI.** Results already downloaded are applied and leave the batch. The rest are reserved, at most 50 keys in one request and about 2 minutes of work ahead: one batch at first, and one batch always when a batch takes longer than 30 seconds. `granted` are analysed. `done` and `busy` go back to the queue for a minute without counting as an attempt; a downloaded result is applied as soon as it arrives.
- **While the AI works.** The reservations of the batch being asked about are renewed every 2 minutes, because Ollama may take 5 and a reservation lasts 5.
- **When to wait.** No cloud sync, a server without sync, signed out, or at the hourly limit: nothing waits. Only a failed reservation (network, 5xx, busy vault) holds sorting, and only with a server that has worked before. The wait is 10 minutes from the first failure, kept in `sync_meta` (`ai_outage`), so failures of other requests, a success in between or a restart never start it again; it ends when reservations have gone 30 minutes without a failure. After it, mail is sorted alone and a reservation is tried in the background once a minute.
- **An email that stays `done` or `busy`** is analysed here after 10 minutes. `ai_shared_waits` keeps when its wait began.
- **After the AI.** The answer is kept in the shared table and uploaded with the next sync, or at once when the queue is empty. A failed AI request gives the reservations back.
- **What a receiving device applies.** The category (unless the conversation's or the sender's category is yours), the rules' labels, priority and mute, and "skipped". Never archive, trash, pin, unread, or a provider patch. The exception is an answer to mail the Browser's queue sent, which only the device that sent it can know: that device gives it the Craigslist rule's pin and label itself.
- **Two answers.** The first stored stays. A device that asked its own AI about the same email takes the stored answer and undoes only what its own answer changed (`mine`, then `was`). A result this device didn't get from its own AI is never undone, so joining never removes a mark.
- **Past work.** The first time the kinds are scanned, `ai-result` and `event-note` are filled from the conversations the AI has already sorted and the notes it has written, so a device that joins uploads them.
- **Keeping.** Sorting reads mail of the last 90 days. An answer is deleted, here and in the vault, 92 days after its email's date, its event's end or the writing of the summary, at most 100 of each kind every 10 minutes. Filling skips anything older and anything the vault has had, so it never returns. With a full vault, as many of the oldest as were refused (200 at most) are deleted once per 30 minutes.
- **Sorting switched off.** A device with AI sorting off, and cloud sync on, still applies the results that other devices paid for: when records arrive, and each time mail is stored (`AiSortingWorker.kick`). It never asks an AI. Switching sorting on later finds those emails already sorted, and the ones not yet sorted take their result from the cloud before any request.
- **Not covered.** Everything the user asks for (compose help, ask AI, event from mail, holiday text, connection test).

## Conversation brief

Kind `ai-brief`, kept in `ai_shared_briefs`. The window asks for a brief 800 ms after a conversation opens with none, through `writeBrief`. The Summarize, Update and Try again button and the agent tool `mail_generate_brief` use it too, and ask for a fresh one.

- **Id.** The account address plus the id of the conversation's newest message (the same ids as an email result). The app counts a brief as current when `forMessageId` is the newest message, so new mail gives a new id, and an old brief can't replace a newer one: it is only applied to a conversation whose newest message it names.
- **Fields.** Summary, urgency, steps, quick replies and the provider's name, inside the encrypted record. `forMessageId` stays local, because IMAP message ids differ between devices.
- **Before the AI.** `writeBrief` takes the stored brief for the conversation's state if there is one. After the AI, the answer is kept with `ON CONFLICT DO NOTHING` (the first one stored stays) and the conversation takes the stored one. A fresh one skips the stored brief, replaces it, and reaches the other devices: `fresh` in the record holds when, and the later one wins. There is no reservation: two devices that open the same email within the same minute may both ask.
- **Receiving.** A downloaded brief waits (`waiting = 1`) until a conversation with that newest message exists. It is put in place when the records arrive and after each mail store (`adoptShared`), so the window finds `aiBrief` and doesn't ask. It looks at the 100 newest waiting briefs, in conversations whose last message is within an hour of the brief's newest message, at most every 20 seconds after a mail store and at once when records arrive. A brief older than 90 days stops waiting; opening the conversation still finds it.
- **No loop.** Putting a brief in a conversation changes none of the fields the conversation kind syncs, and only the brief's own `waiting` flag is written in the shared table, which is not synced.
- **Past work.** The first scan fills the table from conversations whose brief is current.
