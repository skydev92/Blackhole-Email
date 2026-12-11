import { STATE_META } from "../cloud-backup/snapshot.js";
import { isMailbox, mailboxKey, setMark } from "./accounts.js";
import { createKindRegistry } from "./kinds.js";
import { createTracker } from "./tracker.js";

function syncIsOn(db) {
  try {
    return JSON.parse(db.prepare("SELECT value FROM meta WHERE key = ?").get(STATE_META).value).enabled === true;
  } catch {
    return false;
  }
}

export function removeOnRequest(store, accountId, { onlyHere = !syncIsOn(store.db) || store.accountsForSync().mainId() === accountId } = {}) {
  store.inTransaction(() => {
    const account = store.getAccountById(accountId);
    const tracker = createTracker({ db: store.db, inTransaction: (run) => store.inTransaction(run) });
    const remove = () => store.removeAccount(accountId);
    if (!isMailbox(account) || !tracker.installed()) return remove();
    setMark(store.db, mailboxKey(account), onlyHere ? "gone" : "removed");
    if (onlyHere) tracker.quietly(createKindRegistry(), remove);
    else remove();
  });
}
