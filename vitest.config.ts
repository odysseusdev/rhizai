import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        // pure code: no dom, no node-only app code
        test: {
          name: "node",
          include: [
            "src/lib/**/*.test.ts",
            "pipeline/**/*.test.ts",
            "src/app/**/*.node.test.ts",
          ],
          environment: "node",
        },
      },
      {
        // react code, rendered with testing library
        plugins: [react()],
        // the same build-time year vite.config.ts sets, for the about modal's copyright line
        define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
        resolve: {
          alias: {
            "@": fileURLToPath(new URL("./src/app", import.meta.url)),
          },
        },
        test: {
          name: "app",
          include: ["src/app/**/*.test.{ts,tsx}"],
          exclude: ["src/app/**/*.node.test.ts", "node_modules/**"],
          environment: "jsdom",
          setupFiles: ["./src/app/test-setup.ts"],
        },
      },
    ],
  },
});
