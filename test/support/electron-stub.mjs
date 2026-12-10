// What the main process gets for "electron" under node --test: the few calls the store and services
// make, faked; anything else throws with its name, so a test never runs on a silent stand-in.
const noop = () => {};

/** `name` with only `known`'s members: reading or calling anything else throws. */
function strict(name, known = {}, callable = false) {
  const unknown = (what) => new Error(`The Electron stub has no ${what}. Fake it in test/support/electron-stub.mjs if a test needs it.`);
  const target = callable ? Object.assign(function () {}, known) : known;
  return new Proxy(target, {
    get(t, key) {
      if (typeof key === "symbol" || key === "then" || Object.hasOwn(t, key)) return t[key];
      throw unknown(`${name}.${key}`);
    },
    apply() {
      throw unknown(`${name}()`);
    },
    construct() {
      throw unknown(`new ${name}()`);
    }
  });
}

export const app = strict("app", { setPath: noop, getPath: () => "/tmp", requestSingleInstanceLock: () => false, quit: noop, on: noop, whenReady: () => new Promise(() => {}), getVersion: () => "0.0.0-test", isPackaged: false, userAgentFallback: "" });
export const ipcMain = strict("ipcMain", { handle: noop, on: noop });
export const protocol = strict("protocol", { registerSchemesAsPrivileged: noop, handle: noop });
export const safeStorage = strict("safeStorage", { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from("enc:" + s), decryptString: (b) => b.toString().slice(4) });
export const Menu = strict("Menu", {}, true);
export const screen = strict("screen");
export const nativeImage = strict("nativeImage");
export const Tray = strict("Tray", {}, true);
export const shell = strict("shell");
export const dialog = strict("dialog");
export const Notification = strict("Notification", {}, true);
export const net = strict("net");
export const clipboard = strict("clipboard");
export const BrowserWindow = strict("BrowserWindow", {}, true);
export const nativeTheme = strict("nativeTheme");
export const session = strict("session");
export const powerMonitor = strict("powerMonitor");
export default { app, ipcMain, protocol, safeStorage };
