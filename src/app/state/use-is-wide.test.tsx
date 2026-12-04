import { act, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { stubViewportWidth } from "../test-utils/match-media";
import { useIsWide } from "./use-is-wide";

/** @returns a line saying whether the screen is wide */
function Probe(): React.JSX.Element {
  return <p>{useIsWide() ? "wide" : "narrow"}</p>;
}

describe("useIsWide", () => {
  test("is false below the breakpoint and true at it", () => {
    stubViewportWidth(767);
    const { unmount } = render(<Probe />);
    expect(screen.getByText("narrow")).toBeInTheDocument();
    unmount();
    stubViewportWidth(768);
    render(<Probe />);
    expect(screen.getByText("wide")).toBeInTheDocument();
  });

  test("updates when the window is resized across the breakpoint", () => {
    const viewport = stubViewportWidth(500);
    render(<Probe />);
    expect(screen.getByText("narrow")).toBeInTheDocument();
    act(() => viewport.setWidth(1200));
    expect(screen.getByText("wide")).toBeInTheDocument();
    act(() => viewport.setWidth(500));
    expect(screen.getByText("narrow")).toBeInTheDocument();
  });
});
