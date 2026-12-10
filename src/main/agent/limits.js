/** Calls a client may make per window, by kind of tool. Sends get the lowest limit. */
export const DEFAULT_LIMITS = {
  read: { count: 300, windowMs: 6e4 },
  write: { count: 60, windowMs: 6e4 },
  send: { count: 20, windowMs: 36e5 }
};

export class RateLimiter {
  constructor(limits = DEFAULT_LIMITS) {
    this.limits = { ...DEFAULT_LIMITS, ...limits };
    this.calls = new Map();
  }

  /** Counts one call. Returns 0 when it may go ahead, else the seconds until it may. */
  take(clientId, kind = "read", now = Date.now()) {
    const limit = this.limits[kind] ?? this.limits.read;
    const key = `${clientId}:${kind}`;
    const recent = (this.calls.get(key) ?? []).filter((t) => t > now - limit.windowMs);
    this.calls.set(key, recent);
    if (recent.length >= limit.count) return Math.max(1, Math.ceil((recent[0] + limit.windowMs - now) / 1e3));
    recent.push(now);
    return 0;
  }
}
