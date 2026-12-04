import { addTransitionType, startTransition } from "react";
import type { NavigationDirection } from "../../lib/navigation-direction";

/** the media query for a user who asked for less motion */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * the view transition type for a direction. nothing when there is no direction or the user asked for reduced motion,
 * so no slide class is ever picked and the change is instant.
 * @param direction which way the view travels
 * @param reducedMotion whether the user asked for reduced motion
 * @returns the type to add, or undefined
 */
export function transitionTypeFor(
  direction: NavigationDirection | undefined,
  reducedMotion: boolean,
): string | undefined {
  if (direction === undefined || reducedMotion) {
    return undefined;
  }
  return `nav-${direction}`;
}

/**
 * gives back a function that runs a navigation as a transition tagged with the direction, so the css can slide the right way.
 * @returns a function taking the direction and the navigation to run
 */
export function useDirectedNavigate(): (
  direction: NavigationDirection | undefined,
  go: () => void,
) => void {
  return (direction, go) => {
    const type: string | undefined = transitionTypeFor(
      direction,
      window.matchMedia(REDUCED_MOTION_QUERY).matches,
    );
    startTransition(() => {
      if (type !== undefined) {
        addTransitionType(type);
      }
      go();
    });
  };
}
