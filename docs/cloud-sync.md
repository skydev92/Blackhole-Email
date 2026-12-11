# Cloud sync

Devices signed in to the same main account share small encrypted records through Blackhole cloud. The server stores ciphertext only. Code is in `src/main/cloud-sync/`.

## Parts

| File | Job |
| --- | --- |
| `record.js` | Record keys, encrypt, decrypt. Two keys come from the backup key by HKDF-SHA256. |
| `kinds.js` | The registry. `KINDS` lists every kind; adding a kind means adding one entry there. |
| `tracker.js` | Local tables `sync_dirty`, `sync_records`, `sync_meta` and the triggers that fill `sync_dirty`. They are made at run time, never in the app's migrations. |
| `engine.js` | Download, merge, upload, states, timers. |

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

- `sources` are the tables whose writes may change the item. `id` gives the SQL for the item id from `NEW` or `OLD`. `columns` limits an update trigger.
- `ids` lists every local item. It runs once per kind version, to upload what exists, and for the delete guard.
- `read` returns the fields to sync. `null` means the item is gone (a delete if this device synced it before). `undefined` means there is nothing to sync now, which is neither an upload nor a delete.
- `apply` and `remove` write a remote change locally. They run inside a transaction, so their writes never go back to the cloud.
- `merge(local, remote)` gets `{ fields, at, by }` for each side and returns the fields the item becomes. `merge.firstWins` keeps the cloud's copy. `merge.newest` keeps the later `at`.
- Raise `version` when `read` changes shape. The kind is then scanned and uploaded again.

## Rules

- A delete is sent only for an item this device synced before. A kind whose local items are empty while more than 5 synced items are known sends no deletes.
- A local edit made while the other device deleted the item survives and is sent again.
- A record that does not open, or has a kind this version does not know, is skipped. A new kind makes the device read the vault again from the start.
- No server, or a server without sync routes (404 or 503), leaves the app as it was: state `unsupported`, retried every 30 minutes. `holdAiMs()` is 10 minutes at most, and only after a network error from a server that has answered before.

## Running the AI once

`ai-once.js` sits between `AiSortingWorker.drain` (and the event note writer) and the AI. Its kinds are `ai-result` (one per email) and `event-note` (one per note basis); each keeps its rows in a table of its own, `ai_shared_results` and `ai_shared_notes`, made with the other tables of the app (they are not sync's tables and not migrations).

- **Id.** An email is the account address plus `gm-msg-…` or `ms-msg-…`, or the Message-ID header of an IMAP email. An email with no id is analysed on each device. A note is its `eventBriefBasis`.
- **Before the AI.** Results already downloaded are applied and leave the batch. The rest are reserved, up to 50 keys in one request (a window of four batches), so a long backlog costs about one request per window. `granted` are analysed, `done` are downloaded and applied, `busy` wait a minute in the queue without counting as an attempt.
- **When to wait.** No cloud sync, a server without sync (`unsupported`), or signed out: nothing changes. A server that has not answered yet is waited for 8 seconds at most. After a network error from a server that has answered before, the device waits `holdAiMs()` (10 minutes), then analyses alone for a minute at a time.
- **After the AI.** The answer is kept in the shared table, which uploads it within seconds. A failed AI request gives the reservations back.
- **What a receiving device applies.** The category (unless the conversation's or the sender's category is yours), the rules' labels, priority and mute, and "skipped". Never archive, trash, pin, unread, or a provider patch.
- **Two answers.** The first stored stays. A device that analysed the same email alone takes the stored answer and undoes only what its own answer had done.
- **Past work.** The first time the kinds are scanned, `ai-result` and `event-note` are filled from the conversations the AI has already sorted and the notes it has written, so a device that joins uploads them.
- **Not covered.** The conversation brief written when a conversation is opened, the agent tool `mail_generate_brief`, and everything the user asks for (compose help, ask AI, event from mail, holiday text, connection test).
