import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";
import { defineConfig } from "electron-vite";

const envFile = resolve("electron-builder.env");
const local = existsSync(envFile) ? parseEnv(readFileSync(envFile, "utf8")) : {};

function serverUrl(name) {
  const value = (process.env[name] ?? local[name] ?? "").trim();
  if (!value) throw new Error(`${name} is not set: copy electron-builder.env.example to electron-builder.env and fill it in`);
  return JSON.stringify(value.endsWith("/") ? value : `${value}/`);
}

export default defineConfig({
  main: {
    define: {
      __BLACKHOLE_UPDATE_URL__: serverUrl("BLACKHOLE_UPDATE_URL"),
      __BLACKHOLE_VAULT_URL__: serverUrl("BLACKHOLE_VAULT_URL")
    },
    build: {
      outDir: "out-lite/main",
      rollupOptions: {
        input: resolve("src/main/index.js"),
        output: {
          chunkFileNames: "[name]-[hash].js"
        }
      }
    }
  },
  preload: {
    build: {
      outDir: "out-lite/preload",
      rollupOptions: {
        input: resolve("src/preload/index.js")
      }
    }
  },
  renderer: {
    root: resolve("src/renderer"),
    esbuild: {
      jsx: "automatic"
    },
    build: {
      outDir: resolve("out-lite/renderer"),
      emptyOutDir: true,
      minify: "esbuild",
      rollupOptions: {
        input: resolve("src/renderer/index.html")
      }
    }
  }
});
