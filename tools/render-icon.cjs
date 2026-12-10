const { app, BrowserWindow } = require("electron");
const { readFileSync, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");

const [svgPath, pngPath] = process.argv.slice(-2).map((p) => resolve(p));
const size = 1024;
setTimeout(() => { console.error("timed out"); app.exit(1); }, 30000);
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, webPreferences: { offscreen: false } });
  await win.loadURL("about:blank");
  const svg = readFileSync(svgPath, "utf8");
  const dataUrl = await win.webContents.executeJavaScript(`new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = ${size}; c.height = ${size};
      c.getContext("2d").drawImage(img, 0, 0, ${size}, ${size});
      ok(c.toDataURL("image/png"));
    };
    img.onerror = () => fail("svg failed to load");
    img.src = "data:image/svg+xml;base64," + ${JSON.stringify(Buffer.from(svg).toString("base64"))};
  })`);
  writeFileSync(pngPath, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`wrote ${pngPath}`);
  app.exit(0);
});
