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
| `accounts.js` | Account ids differ between devices (`acc-<connector>-<address>`, with a hash suffix when two addresses collide), so a synced item names an account by its lower-case address. |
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

- `sources` are the tables whose writes may change the item. `id` gives the SQL for the item id from `NEW` or `OLD`; an id that is `NULL` marks nothing. `fanOut(row)` replaces `id` with a query returning many ids. `columns` limits an update trigger. `when(row)` limits inserts and deletes to rows that matter, `changed(old, new)` limits updates, and `onDelete(row)` adds SQL to the delete trigger.
- `ids` lists every local item. It runs once per kind version, to upload what exists, and for the delete guard.
- `read` returns the fields to sync. `null` means the item is gone (a delete if this device synced it before). `undefined` means there is nothing to sync now, which is neither an upload nor a delete.
- `apply` and `remove` write a remote change locally. They run inside a transaction, so their writes never go back to the cloud. `apply` returns `false` when the item can't be written yet (a conversation this device hasn't downloaded). The engine keeps the record in `sync_waiting`, records the local state as synced so nothing is sent back, and tries again after each download.
- `merge(local, remote)` gets `{ fields, at, by }` for each side and returns the fields the item becomes. `merge.firstWins` keeps the cloud's copy. `merge.newest` keeps the later `at`.
- Raise `version` when `read` changes shape. The kind is then scanned and uploaded again.

## Rules

- A delete is sent only for an item this device synced before. A kind whose local items are empty while more than 5 synced items are known sends no deletes.
- A local edit made while the other device deleted the item survives and is sent again.
- A record that does not open, or has a kind this version does not know, is skipped. A new kind makes the device read the vault again from the start.
- No server, or a server without sync routes (404 or 503), leaves the app as it was: state `unsupported`, retried every 30 minutes. `holdAiMs()` is 10 minutes at most, and only after a network error from a server that has answered before.

## Conversation state

Kind `conversation` syncs labels, a category the person chose, mute, set aside, snooze, reminder, comments and assignment. Drafts, scheduled sends and everything the mail providers sync stay out.

- The id is `<account address>|<provider thread id>` for Gmail (`gm-thr-`) and Outlook (`ms-thr-`) conversations. IMAP conversation ids depend on which message a device saw first, so those conversations don't sync.
- Each field has its own time (`t` in the record). The newest wins per field; a tie goes to the larger value, so both devices pick the same one.
- A conversation with no state and no history sends nothing. Deleting a conversation never sends a delete, and it clears the item's times, so one that returns blank is not read as "everything cleared".
- A snooze applies only from a mailbox it can come from, and a cleared snooze puts the conversation back where the provider has it.
