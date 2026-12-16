import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  clearSavedScroll,
  useScrollRestoration,
} from "./use-scroll-restoration";

/** the pretend window scroll, since jsdom does no layout */
let windowScroll = 0;

/**
 * the screens and the controls, with the hook mounted.
 * @returns the app
 */
function App(): React.JSX.Element {
  useScrollRestoration();
  const navigate = useNavigate();
  return (
    <>
      <button type="button" onClick={() => navigate("/entry")}>
        open entry
      </button>
      <button type="button" onClick={() => navigate(-1)}>
        back
      </button>
      <div data-scroll-pane="main" data-testid="pane" />
      <Routes>
        <Route path="/results" element={<p>results</p>} />
        <Route path="/entry" element={<p>entry</p>} />
      </Routes>
    </>
  );
}

/**
 * scrolls the pretend window and tells the page, as a real scroll would.
 * @param top the new scroll position
 */
function scrollWindowTo(top: number): void {
  windowScroll = top;
  act(() => {
    document.dispatchEvent(new Event("scroll"));
  });
}

beforeEach(() => {
  windowScroll = 0;
  clearSavedScroll();
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    get: () => windowScroll,
  });
  vi.spyOn(window, "scrollTo").mockImplementation(((
    _x: number,
    top: number,
  ) => {
    windowScroll = top;
  }) as typeof window.scrollTo);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useScrollRestoration", () => {
  test("going back puts the results where they were", async () => {
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    scrollWindowTo(500);
    await userEvent.click(screen.getByRole("button", { name: "open entry" }));
    // the entry opens at the top
    scrollWindowTo(0);
    await userEvent.click(screen.getByRole("button", { name: "back" }));
    await waitFor(() => expect(windowScroll).toBe(500));
  });

  test("going back puts a pane where it was", async () => {
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    const pane: HTMLElement = screen.getByTestId("pane");
    // jsdom does no layout, so the pane keeps whatever it is told
    let paneScroll = 0;
    Object.defineProperty(pane, "scrollTop", {
      configurable: true,
      get: () => paneScroll,
      set: (top: number) => {
        paneScroll = top;
      },
    });
    paneScroll = 300;
    act(() => {
      pane.dispatchEvent(new Event("scroll"));
    });
    await userEvent.click(screen.getByRole("button", { name: "open entry" }));
    paneScroll = 0;
    act(() => {
      pane.dispatchEvent(new Event("scroll"));
    });
    await userEvent.click(screen.getByRole("button", { name: "back" }));
    await waitFor(() => expect(paneScroll).toBe(300));
  });

  test("a reload starts at the top", () => {
    windowScroll = 0;
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test("opening a new address does not restore anything", async () => {
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    scrollWindowTo(500);
    await userEvent.click(screen.getByRole("button", { name: "open entry" }));
    expect(window.scrollTo).not.toHaveBeenCalled();
  });

  test("waits for a short page to grow, then restores", async () => {
    // a window that cannot scroll past what is loaded, like results still arriving
    let loadedHeight = 0;
    vi.mocked(window.scrollTo).mockImplementation(((
      _x: number,
      top: number,
    ) => {
      windowScroll = Math.min(top, loadedHeight);
    }) as typeof window.scrollTo);
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    loadedHeight = 2000;
    scrollWindowTo(600);
    await userEvent.click(screen.getByRole("button", { name: "open entry" }));
    scrollWindowTo(0);
    // going back, the page is still short
    loadedHeight = 100;
    await userEvent.click(screen.getByRole("button", { name: "back" }));
    expect(windowScroll).toBe(100);
    // the rows arrive
    loadedHeight = 2000;
    await waitFor(() => expect(windowScroll).toBe(600));
  });

  test("stops when the user scrolls", async () => {
    let loadedHeight = 0;
    vi.mocked(window.scrollTo).mockImplementation(((
      _x: number,
      top: number,
    ) => {
      windowScroll = Math.min(top, loadedHeight);
    }) as typeof window.scrollTo);
    render(
      <MemoryRouter initialEntries={["/results"]}>
        <App />
      </MemoryRouter>,
    );
    loadedHeight = 2000;
    scrollWindowTo(600);
    await userEvent.click(screen.getByRole("button", { name: "open entry" }));
    scrollWindowTo(0);
    loadedHeight = 100;
    await userEvent.click(screen.getByRole("button", { name: "back" }));
    act(() => {
      window.dispatchEvent(new Event("wheel"));
    });
    loadedHeight = 2000;
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(windowScroll).toBe(100);
  });
});
