import { register } from "node:module";

// The main process imports "electron"; under node --test it gets a stub with the few calls the
// store and services make at load time.
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(specifier, context, next) {
  if (specifier === "electron") return { url: ${JSON.stringify(new URL("./electron-stub.mjs", import.meta.url).href)}, shortCircuit: true };
  return next(specifier, context);
}`));
globalThis.__dirname = new URL("../../out-lite/main", import.meta.url).pathname;
globalThis.__filename = `${globalThis.__dirname}/index.js`;

// Times are read in a zone with daylight saving, whatever the machine's.
process.env.TZ = "America/New_York";

// Tests never reach the network: only this computer's loopback address.
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)) return Promise.reject(new Error(`Tests don’t reach ${url.hostname}.`));
  return realFetch(input, init);
};
