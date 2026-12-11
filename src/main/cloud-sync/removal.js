import { isMailbox, mailboxKey, setMark } from "./accounts.js";
import { createKindRegistry } from "./kinds.js";
import { createTracker } from "./tracker.js";

export function removeOnRequest(store, accountId, { onlyHere = store.accountsForSync().mainId() === accountId } = {}) {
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
