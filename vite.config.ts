import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => ({
  define: { __DEV__: JSON.stringify(mode === "development") },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(root, "src/popup/index.html"),
        overlay: resolve(root, "src/overlay/index.html"),
        break: resolve(root, "src/fallback/break.html"),
        background: resolve(root, "src/background/service-worker.ts"),
        content: resolve(root, "src/content/content-script.ts")
      },
      output: {
        entryFileNames: "assets/[name].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name][extname]"
      }
    }
  }
}));
