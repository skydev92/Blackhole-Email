import { register, syncBuiltinESMExports } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import dns from "node:dns";
import net from "node:net";

// The main process imports "electron"; under node --test it gets a stub with the few calls the
// store and services make at load time.
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  if (specifier === "electron") return { url: ${JSON.stringify(new URL("./electron-stub.mjs", import.meta.url).href)}, shortCircuit: true };
  return next(specifier, context);
}`));
globalThis.__dirname = fileURLToPath(new URL("../../out-lite/main", import.meta.url));
globalThis.__filename = join(globalThis.__dirname, "index.js");

// Times are read in a zone with daylight saving, whatever the machine's.
process.env.TZ = "America/New_York";

// BLACKHOLE_TEST_NOW=<instant> runs the clock from that instant instead of now, so the suite can be
// checked on any day: `npm run test:dates`.
if (process.env.BLACKHOLE_TEST_NOW) {
  const RealDate = Date;
  const offset = RealDate.parse(process.env.BLACKHOLE_TEST_NOW) - RealDate.now();
  if (Number.isNaN(offset)) throw new Error(`BLACKHOLE_TEST_NOW isn’t a date: ${process.env.BLACKHOLE_TEST_NOW}`);
  globalThis.Date = class extends RealDate {
    constructor(...args) {
      if (args.length === 0) super(RealDate.now() + offset);
      else super(...args);
    }
    static now() {
      return RealDate.now() + offset;
    }
  };
}

// Tests never reach the network: only this computer's loopback address. Every socket (plain, TLS,
// HTTP, IMAP, SMTP, fetch) connects through net.Socket#connect, and names are looked up through dns.
const isLoopback = (host) => /^(localhost|127(\.\d+){3}|::1|\[::1\]|::ffff:127(\.\d+){3})$/i.test(String(host));
const refuse = (host) => new Error(`Tests don’t reach ${host}: only this computer’s loopback address.`);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  let host = null;
  if (first && typeof first === "object") host = first.path == null ? first.host ?? "localhost" : null;
  else if (typeof first === "number" || /^\d+$/.test(String(first))) host = typeof args[1] === "string" ? args[1] : "localhost";
  if (host !== null && !isLoopback(host)) throw refuse(host);
  return connect.apply(this, args);
};
const guardNames = (target, promises) => {
  for (const key of Object.getOwnPropertyNames(target)) {
    const real = target[key];
    if (typeof real !== "function" || !/^(lookup|resolve|reverse)/.test(key)) continue;
    target[key] = promises
      ? async function (host, ...rest) {
          if (!isLoopback(host)) throw refuse(host);
          return real.call(this, host, ...rest);
        }
      : function (host, ...rest) {
          if (!isLoopback(host)) throw refuse(host);
          return real.call(this, host, ...rest);
        };
  }
};
guardNames(dns, false);
guardNames(dns.Resolver.prototype, false);
guardNames(dns.promises, true);
guardNames(dns.promises.Resolver.prototype, true);
syncBuiltinESMExports();
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (!isLoopback(url.hostname)) return Promise.reject(refuse(url.hostname));
  return realFetch(input, init);
};
