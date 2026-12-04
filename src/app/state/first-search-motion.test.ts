import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { playBarMotion, startFirstSearchMotion } from "./first-search-motion";

/**
 * pretends the user does or does not want reduced motion.
 * @param reduce whether reduced motion is asked for
 */
function stubReducedMotion(reduce: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduce") ? reduce : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

/**
 * a landing screen with a pill and the text group, and a bottom bar with a pill and a round button, with `animate` spied on.
 * @returns the bar and the spy
 */
function setUpPage(): { bar: HTMLElement; animate: ReturnType<typeof vi.fn> } {
  document.body.innerHTML = `
    <main><div data-landing-text><h1>rhizai</h1></div><search></search></main>
    <div id="bar"><search></search><button data-round-button></button></div>`;
  const animate = vi.fn(() => ({ addEventListener: () => undefined }));
  Element.prototype.animate = animate as unknown as Element["animate"];
  const bar = document.getElementById("bar") as HTMLElement;
  return { bar, animate };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("first search motion", () => {
  test("fades a copy of the landing text, then moves the pill and scales the buttons in", () => {
    stubReducedMotion(false);
    const { bar, animate } = setUpPage();
    startFirstSearchMotion();
    // the copy of the landing text, hidden from screen readers
    expect(
      document.body.querySelectorAll(":scope > [aria-hidden='true']"),
    ).toHaveLength(1);
    expect(animate).toHaveBeenCalledTimes(1);
    playBarMotion(bar);
    // the pill and the one round button
    expect(animate).toHaveBeenCalledTimes(3);
  });

  test("does nothing under reduced motion", () => {
    stubReducedMotion(true);
    const { bar, animate } = setUpPage();
    startFirstSearchMotion();
    playBarMotion(bar);
    expect(animate).not.toHaveBeenCalled();
    expect(
      document.body.querySelectorAll(":scope > [aria-hidden='true']"),
    ).toHaveLength(0);
  });

  test("a bar that shows with no first search does not animate", () => {
    stubReducedMotion(false);
    const { bar, animate } = setUpPage();
    playBarMotion(bar);
    expect(animate).not.toHaveBeenCalled();
  });

  test("forgets the landing position if no bar shows", () => {
    stubReducedMotion(false);
    const { bar, animate } = setUpPage();
    startFirstSearchMotion();
    animate.mockClear();
    vi.advanceTimersByTime(2500);
    playBarMotion(bar);
    expect(animate).not.toHaveBeenCalled();
  });
});
