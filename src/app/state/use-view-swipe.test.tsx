import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, test, vi } from "vitest";
import type { NavigationDirection } from "../../lib/navigation-direction";
import { useViewSwipe } from "./use-view-swipe";

type AreaProps = {
  onSwipe: (direction: NavigationDirection) => void;
};

/**
 * a swipe area with plain text, a search field and a sideways-scrolling strip in it.
 * @param props the area props
 * @param props.onSwipe called with a swipe's direction
 * @returns the area
 */
function Area({ onSwipe }: AreaProps): React.JSX.Element {
  const area = useRef<HTMLDivElement>(null);
  useViewSwipe({ area, onSwipe });
  return (
    <div ref={area}>
      <p>plain text</p>
      <input aria-label="field" />
      <div data-testid="scroller" style={{ overflowX: "auto" }}>
        <span>wide content</span>
      </div>
    </div>
  );
}

/**
 * plays a touch from one point to another on an element.
 * @param element where the touch starts and ends
 * @param from the start point
 * @param to the end point
 * @param pointerType touch by default
 */
function drag(
  element: Element,
  from: { x: number; y: number },
  to: { x: number; y: number },
  pointerType = "touch",
): void {
  // jsdom has no PointerEvent, so a mouse event is given the pointer fields the hook reads
  const make = (type: string, point: { x: number; y: number }): Event => {
    const event = new MouseEvent(type, {
      bubbles: true,
      clientX: point.x,
      clientY: point.y,
    });
    Object.assign(event, { pointerId: 1, pointerType, isPrimary: true });
    return event;
  };
  fireEvent(element, make("pointerdown", from));
  fireEvent(element, make("pointerup", to));
}

describe("useViewSwipe", () => {
  test("reports a swipe toward the leading side as forward", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    drag(
      screen.getByText("plain text"),
      { x: 250, y: 300 },
      { x: 100, y: 305 },
    );
    expect(onSwipe).toHaveBeenCalledWith("forward");
  });

  test("reports a swipe toward the trailing side as back", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    drag(
      screen.getByText("plain text"),
      { x: 100, y: 300 },
      { x: 250, y: 300 },
    );
    expect(onSwipe).toHaveBeenCalledWith("back");
  });

  test("a vertical scroll is not a swipe", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    drag(
      screen.getByText("plain text"),
      { x: 200, y: 100 },
      { x: 190, y: 400 },
    );
    expect(onSwipe).not.toHaveBeenCalled();
  });

  test("a swipe that starts in a field is ignored", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    drag(
      screen.getByLabelText("field"),
      { x: 250, y: 300 },
      { x: 100, y: 300 },
    );
    expect(onSwipe).not.toHaveBeenCalled();
  });

  test("a mouse drag is ignored", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    drag(
      screen.getByText("plain text"),
      { x: 250, y: 300 },
      { x: 100, y: 300 },
      "mouse",
    );
    expect(onSwipe).not.toHaveBeenCalled();
  });

  test("calls the handler from the latest render", () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Area onSwipe={first} />);
    rerender(<Area onSwipe={latest} />);
    drag(
      screen.getByText("plain text"),
      { x: 250, y: 300 },
      { x: 100, y: 300 },
    );
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledWith("forward");
  });

  test("a swipe that starts on content scrolling sideways is ignored", () => {
    const onSwipe = vi.fn();
    render(<Area onSwipe={onSwipe} />);
    const scroller: HTMLElement = screen.getByTestId("scroller");
    // jsdom does no layout, so say the content is wider than its box
    Object.defineProperty(scroller, "scrollWidth", { value: 600 });
    Object.defineProperty(scroller, "clientWidth", { value: 300 });
    drag(
      screen.getByText("wide content"),
      { x: 250, y: 300 },
      { x: 100, y: 300 },
    );
    expect(onSwipe).not.toHaveBeenCalled();
  });
});
