const noop = () => {};
const handler = { get: (t, k) => (k in t ? t[k] : (typeof k === "string" ? proxy() : undefined)) };
function proxy() { const f = function () { return proxy(); }; return new Proxy(f, { get: (t, k) => k === "then" ? undefined : (k === Symbol.toPrimitive ? () => "" : proxy()), apply: () => proxy() }); }
export const app = { setPath: noop, getPath: () => "/tmp", requestSingleInstanceLock: () => false, quit: noop, on: noop, whenReady: () => new Promise(() => {}), getVersion: () => "0.0.0-test", isPackaged: false, userAgentFallback: "" };
export const ipcMain = { handle: noop, on: noop };
export const protocol = { registerSchemesAsPrivileged: noop, handle: noop };
export const safeStorage = { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from("enc:" + s), decryptString: (b) => b.toString().slice(4) };
export const Menu = proxy(), screen = proxy(), nativeImage = proxy(), Tray = proxy(), shell = proxy(), dialog = proxy(), Notification = proxy(), net = proxy(), clipboard = proxy(), BrowserWindow = proxy(), nativeTheme = {}, session = proxy(), powerMonitor = proxy();
export default { app, ipcMain, protocol, safeStorage };
