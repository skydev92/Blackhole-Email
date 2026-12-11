import { STATE_META } from "../cloud-backup/snapshot.js";
import { emailOfAccount, isMailbox, mailboxKey, namedAway, setMark } from "./accounts.js";
import { createKindRegistry } from "./kinds.js";
import { fieldsHash } from "./record.js";
import { nameInScopes } from "./scope.js";
import { createTracker } from "./tracker.js";

const turnOffs = new WeakMap();

export const onSignOutOfAll = (db, turnOff) => void turnOffs.set(db, turnOff);

const NAMES_MAILBOXES = ["applicant-details", "profile"];

function syncIsOn(db) {
  try {
    return JSON.parse(db.prepare("SELECT value FROM meta WHERE key = ?").get(STATE_META).value).enabled === true;
  } catch {
    return false;
  }
}

export function removeKeepingNames(store, accountId) {
  const registry = createKindRegistry();
  const naming = NAMES_MAILBOXES.map(registry.get).flatMap((kind) => kind.ids(store.db).map((id) => ({ kind, id, fields: kind.read(store.db, id) })));
  store.removeAccount(accountId);
  for (const { kind, id, fields } of naming) if (fieldsHash(kind.read(store.db, id)) !== fieldsHash(fields)) kind.apply(store.db, id, fields);
}

export function removeOnRequest(store, accountId, { onlyHere = !syncIsOn(store.db) || store.accountsForSync().mainId() === accountId } = {}) {
  store.inTransaction(() => {
    const account = store.getAccountById(accountId);
    const tracker = createTracker({ db: store.db, inTransaction: (run) => store.inTransaction(run) });
    if (!isMailbox(account) || !tracker.installed()) return store.removeAccount(accountId);
    setMark(store.db, mailboxKey(account), onlyHere ? "gone" : "removed");
    const remove = () => removeKeepingNames(store, accountId);
    if (onlyHere) tracker.quietly(createKindRegistry(), remove);
    else remove();
  });
}

export function signOutOfAll(store) {
  turnOffs.get(store.db)?.();
  for (const account of store.getAllAccounts()) if (isMailbox(account)) removeOnRequest(store, account.id, { onlyHere: true });
}

export function nameAgain(db, accountId) {
  const email = emailOfAccount(db, accountId);
  nameInScopes(db, email, accountId);
  const registry = createKindRegistry();
  for (const { kind: name, id } of namedAway(db, email)) {
    const kind = registry.get(name);
    const fields = kind.read(db, id);
    if (fields) kind.apply(db, id, fields);
  }
}
