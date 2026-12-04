import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the logo and other static assets live in assets/ at the root
  publicDir: "assets",
  build: {
    // the small dictionary files (patterns.json) must stay real files, so the app fetches every dictionary file the same way
    assetsInlineLimit: (filePath: string): boolean | undefined =>
      filePath.endsWith(".json") ? false : undefined,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src/app", import.meta.url)),
    },
  },
});
