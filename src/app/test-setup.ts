import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { stubSystemTheme } from "./test-utils/match-media";

// jsdom has no matchMedia, and the theme provider needs one. tests that care about the system theme stub it again.
beforeEach(() => {
  stubSystemTheme(false);
});

afterEach(() => {
  cleanup();
});
