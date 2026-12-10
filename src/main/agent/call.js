import { AgentError, notFound } from "./schemas.js";
import { calendarZone } from "./present.js";
import { versionOf } from "./changes.js";

/**
 * What a tool sees of one call: the client and its grant, the accounts it may touch, and lookups
 * that refuse records outside them. A record on an account the client isn't allowed is reported
 * as not found, so its existence never leaks.
 */
export function makeCall(ctx, { client, scopes }) {
  const store = ctx.store;
  const allowed = new Set(client.accountIds ?? []);
  const accounts = store.getAllAccounts().filter((a) => allowed.has(a.id));
  const accountIds = new Set(accounts.map((a) => a.id));
  const settings = store.getSettings();
  const zone = calendarZone(settings);

  const call = {
    ctx,
    store,
    sql: store.db,
    client,
    scopes: new Set(scopes),
    accounts,
    accountIds,
    settings,
    zone,
    source: `agent:${client.id}`,
    hasScope: (scope) => call.scopes.has(scope),
    requireScope(scope) {
      if (!call.scopes.has(scope)) throw new AgentError("forbidden_scope", `This needs the ${scope} scope, which this client wasn’t granted. The user can grant it in Settings → AI Agent Integrations.`, { scope });
    },
    /** The account if the client may use it; a sender or target outside the grant is refused by name. */
    requireAccount(accountId, what = "That account") {
      const account = accounts.find((a) => a.id === accountId);
      if (!account) throw new AgentError("account_not_allowed", `${what} isn’t one this client may use.`, { accountId });
      return account;
    },
    accountEmail: (accountId) => accounts.find((a) => a.id === accountId)?.email ?? null,
    ownAddresses: () => accounts.map((a) => a.email),
    thread(id) {
      const thread = typeof id === "string" ? store.getThreadById(id) : null;
      if (!thread || !accountIds.has(thread.accountId)) throw notFound("That conversation");
      return thread;
    },
    threads(ids) {
      return ids.map((id) => call.thread(id));
    },
    event(id) {
      const known = typeof id === "string" ? store.calendarEventNowKnownAs(id) : null;
      const event = known ? store.getCalendarEvent(known) : null;
      if (!event || !accountIds.has(event.accountId)) throw notFound("That event");
      return event;
    },
    series(id) {
      const series = typeof id === "string" ? store.getCalendarSeries(id) : null;
      if (!series || !accountIds.has(series.accountId)) throw notFound("That series");
      return series;
    },
    version: (entity, id) => versionOf(store.db, entity, id),
    /** Refuses a write made against a version that is no longer current. */
    checkVersion(entity, id, expected, current) {
      if (expected === void 0) return;
      const now = versionOf(store.db, entity, id);
      if (now !== expected) {
        throw new AgentError("version_conflict", `It changed since you read it (version ${expected}, now ${now}). Read it again and retry.`, {
          entity,
          id,
          expectedVersion: expected,
          currentVersion: now,
          ...current ? { current: current() } : {}
        });
      }
    }
  };
  return call;
}
