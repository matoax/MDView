import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@mdview/shared": fileURLToPath(
        new URL("../../packages/shared/src", import.meta.url),
      ),
      "@mdview/i18n": fileURLToPath(
        new URL("../../packages/i18n/src", import.meta.url),
      ),
      "@mdview/markdown": fileURLToPath(
        new URL("../../packages/markdown/src", import.meta.url),
      ),
      "@mdview/editor-core": fileURLToPath(
        new URL("../../packages/editor-core/src", import.meta.url),
      ),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },
});
