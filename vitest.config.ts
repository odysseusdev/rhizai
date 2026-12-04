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
          include: ["src/lib/**/*.test.ts", "pipeline/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        // react code, rendered with testing library
        plugins: [react()],
        resolve: {
          alias: {
            "@": fileURLToPath(new URL("./src/app", import.meta.url)),
          },
        },
        test: {
          name: "app",
          include: ["src/app/**/*.test.{ts,tsx}"],
          environment: "jsdom",
          setupFiles: ["./src/app/test-setup.ts"],
        },
      },
    ],
  },
});
