import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the logo and other static assets live in assets/ at the root
  publicDir: "assets",
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src/app", import.meta.url)),
    },
  },
});
