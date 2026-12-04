import type { NavigationDirection } from "./navigation-direction";

/** how far a swipe has to travel sideways, in pixels */
const MINIMUM_DISTANCE = 64;

/** how many times further sideways than vertically a swipe has to go, so scrolling is not mistaken for one */
const MINIMUM_SIDEWAYS_RATIO = 1.5;

/** a touch that starts this close to either screen edge is left to the phone's own back gesture, in pixels */
const EDGE_GUARD = 24;

/** what happened between a finger going down and coming up */
export type SwipeInput = {
  /** sideways movement in pixels, negative when the finger moved toward the leading side (left) */
  deltaX: number;
  /** vertical movement in pixels */
  deltaY: number;
  /** where the finger first touched, in pixels from the leading edge of the screen */
  startX: number;
  /** the screen width in pixels */
  viewportWidth: number;
  /** true when the touch started somewhere a swipe must not count: a field, or content that scrolls sideways */
  startedInIgnoredArea: boolean;
};

/**
 * decides whether a touch was a deliberate sideways swipe, and which way it goes.
 * toward the leading side is forward, matching the slide, and toward the trailing side is back.
 * @param input the movement and where it started
 * @returns forward or back, or undefined when it was not a swipe
 */
export function classifySwipe(
  input: SwipeInput,
): NavigationDirection | undefined {
  const { deltaX, deltaY, startX, viewportWidth, startedInIgnoredArea } = input;
  if (startedInIgnoredArea) {
    return undefined;
  }
  if (startX < EDGE_GUARD || startX > viewportWidth - EDGE_GUARD) {
    return undefined;
  }
  const sideways: number = Math.abs(deltaX);
  if (sideways < MINIMUM_DISTANCE) {
    return undefined;
  }
  if (sideways < Math.abs(deltaY) * MINIMUM_SIDEWAYS_RATIO) {
    return undefined;
  }
  return deltaX < 0 ? "forward" : "back";
}
