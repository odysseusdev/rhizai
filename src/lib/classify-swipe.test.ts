import { describe, expect, test } from "vitest";
import { classifySwipe, type SwipeInput } from "./classify-swipe";

/** a clear swipe toward the leading side, from the middle of a 390px screen */
const BASE: SwipeInput = {
  deltaX: -120,
  deltaY: 10,
  startX: 200,
  viewportWidth: 390,
  startedInIgnoredArea: false,
};

describe("classifySwipe", () => {
  test("toward the leading side is forward", () => {
    expect(classifySwipe(BASE)).toBe("forward");
  });

  test("toward the trailing side is back", () => {
    expect(classifySwipe({ ...BASE, deltaX: 120 })).toBe("back");
  });

  test("a short movement is not a swipe", () => {
    expect(classifySwipe({ ...BASE, deltaX: -40 })).toBeUndefined();
  });

  test("scrolling mostly up or down is not a swipe", () => {
    expect(
      classifySwipe({ ...BASE, deltaX: -80, deltaY: 200 }),
    ).toBeUndefined();
  });

  test("a diagonal that is not clearly sideways is not a swipe", () => {
    expect(
      classifySwipe({ ...BASE, deltaX: -100, deltaY: 80 }),
    ).toBeUndefined();
  });

  test("a start at the left or right edge is left to the phone", () => {
    expect(classifySwipe({ ...BASE, startX: 10 })).toBeUndefined();
    expect(classifySwipe({ ...BASE, startX: 380 })).toBeUndefined();
  });

  test("a start just inside the edge guard counts", () => {
    expect(classifySwipe({ ...BASE, startX: 30 })).toBe("forward");
  });

  test("a start in a field or sideways-scrolling content is ignored", () => {
    expect(
      classifySwipe({ ...BASE, startedInIgnoredArea: true }),
    ).toBeUndefined();
  });

  test("exactly the minimum distance counts", () => {
    expect(classifySwipe({ ...BASE, deltaX: -64, deltaY: 0 })).toBe("forward");
  });
});
