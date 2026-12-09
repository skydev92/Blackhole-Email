import { createServer } from "vite";
import { resolve } from "node:path";

const port = Number(process.env.CC_DEV_PORT ?? 5173);
const server = await createServer({
  configFile: false,
  root: resolve("src/renderer"),
  esbuild: { jsx: "automatic" },
  server: { port, strictPort: true }
});
await server.listen();
server.printUrls();
