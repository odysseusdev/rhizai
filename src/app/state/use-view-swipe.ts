import { type RefObject, useEffect, useRef } from "react";
import { classifySwipe } from "../../lib/classify-swipe";
import type { NavigationDirection } from "../../lib/navigation-direction";

/** things a swipe must never start on: fields, where a sideways drag moves the caret or selects text */
const FIELD_SELECTOR =
  "input, textarea, select, [contenteditable], [role='searchbox']";

/**
 * whether a touch started somewhere a swipe must not count: a field, or content that scrolls sideways.
 * @param target where the touch started
 * @param area the swipe area, where the search stops
 * @returns true when the swipe should be ignored
 */
function startedInIgnoredArea(
  target: EventTarget | null,
  area: HTMLElement,
): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  if (target.closest(FIELD_SELECTOR) !== null) {
    return true;
  }
  for (
    let element: Element | null = target;
    element !== null && element !== area;
    element = element.parentElement
  ) {
    const overflowX: string = getComputedStyle(element).overflowX;
    if (
      (overflowX === "auto" || overflowX === "scroll") &&
      element.scrollWidth > element.clientWidth
    ) {
      return true;
    }
  }
  return false;
}

type ViewSwipeOptions = {
  /** the area that listens for swipes */
  area: RefObject<HTMLElement | null>;
  /** called with the direction of a deliberate swipe */
  onSwipe: (direction: NavigationDirection) => void;
  /** false to turn the swipe off, such as on wide screens where the tabs sit beside the word */
  enabled?: boolean;
};

/**
 * listens for a sideways swipe on an area and reports its direction. touch and pen only, so a mouse drag does not change view.
 * the area should have `touch-action: pan-y`, which leaves vertical scrolling to the browser. if the browser takes the gesture over
 * (a scroll, or the phone's own back gesture) it cancels the pointer and nothing is reported.
 * @param options the area and the handler
 * @param options.area the swipe area
 * @param options.onSwipe called with the direction
 * @param options.enabled false to turn the swipe off
 */
export function useViewSwipe({
  area,
  onSwipe,
  enabled = true,
}: ViewSwipeOptions): void {
  // the latest handler, so the listeners below do not need to be rebound on every render
  const handler = useRef(onSwipe);
  handler.current = onSwipe;

  useEffect(() => {
    const element: HTMLElement | null = area.current;
    if (element === null || !enabled) {
      return;
    }
    let start:
      | { pointerId: number; x: number; y: number; ignored: boolean }
      | undefined;

    function onPointerDown(event: PointerEvent): void {
      if (event.pointerType === "mouse" || !event.isPrimary) {
        return;
      }
      start = {
        pointerId: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        ignored: startedInIgnoredArea(event.target, element as HTMLElement),
      };
    }

    function onPointerUp(event: PointerEvent): void {
      if (start === undefined || start.pointerId !== event.pointerId) {
        return;
      }
      const direction: NavigationDirection | undefined = classifySwipe({
        deltaX: event.clientX - start.x,
        deltaY: event.clientY - start.y,
        startX: start.x,
        viewportWidth: window.innerWidth,
        startedInIgnoredArea: start.ignored,
      });
      start = undefined;
      if (direction !== undefined) {
        handler.current(direction);
      }
    }

    function onPointerCancel(): void {
      start = undefined;
    }

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointerup", onPointerUp);
    element.addEventListener("pointercancel", onPointerCancel);
    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointerup", onPointerUp);
      element.removeEventListener("pointercancel", onPointerCancel);
    };
  }, [area, enabled]);
}
