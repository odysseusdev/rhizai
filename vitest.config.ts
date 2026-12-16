import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default defineConfig({
  test: {
    projects: [
      {
        // pure code: no dom, no node-only app code
        resolve: viteConfig.resolve,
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
        // the app's build-time year and its `@` and `@lib` aliases, as vite.config.ts sets them
        define: viteConfig.define,
        resolve: viteConfig.resolve,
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
