import { resolve } from "node:path";
import { defineConfig } from "electron-vite";

export default defineConfig({
  main: {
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
