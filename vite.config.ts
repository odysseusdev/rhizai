import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // the logo and other static assets live in assets/ at the root
  publicDir: "assets",
  // the year the app was built, for the copyright line
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  build: {
    rolldownOptions: {
      output: {
        // the libraries change rarely and the app code often, so they get their own files and stay cached across releases.
        // it also keeps every chunk under vite's 500 kB warning, which one combined bundle (about 555 kB) went over.
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            { name: "vendor", test: /node_modules/ },
          ],
        },
      },
    },
    // the small dictionary files (patterns.json) must stay real files, so the app fetches every dictionary file the same way
    assetsInlineLimit: (filePath: string): boolean | undefined =>
      filePath.endsWith(".json") ? false : undefined,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src/app", import.meta.url)),
      "@lib": fileURLToPath(new URL("./src/lib", import.meta.url)),
    },
  },
});
