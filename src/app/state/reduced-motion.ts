/** the media query for a user who asked for less motion */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * whether the user asked for reduced motion, right now.
 * @returns true when motion should be off
 */
export function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
