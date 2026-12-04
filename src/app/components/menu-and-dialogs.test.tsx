import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, test } from "vitest";
import manifest from "../../../data/generated/manifest.json";
import { version as appVersion } from "../../../package.json";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { THEME_STORAGE_KEY } from "../state/theme";
import { ThemeProvider } from "../state/theme-provider";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";
import { Frame } from "./frame";

/** @returns the frame, with the providers it needs, ready to use */
function renderFrame(): ReturnType<typeof userEvent.setup> {
  render(
    <MemoryRouter>
      <DictionaryProviders>
        <ThemeProvider>
          <ReadingModeProvider>
            <Frame />
          </ReadingModeProvider>
        </ThemeProvider>
      </DictionaryProviders>
    </MemoryRouter>,
  );
  return userEvent.setup();
}

const menuButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Menu" });

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.classList.remove("dark");
});

describe("menu popover", () => {
  test("opens with focus inside and shows its items", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    const popover = document.querySelector('[data-slot="popover-content"]');
    expect(popover).not.toBeNull();
    expect(popover).toContainElement(document.activeElement as HTMLElement);
    expect(screen.getByRole("group", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "About" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Attributions & licence" }),
    ).toBeInTheDocument();
  });

  test("escape closes it and focus goes back to the menu button", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("group", { name: "Theme" })).toBeNull();
    expect(menuButton()).toHaveFocus();
  });

  test("tapping outside closes it", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(document.body);
    expect(screen.queryByRole("group", { name: "Theme" })).toBeNull();
  });

  test("the current theme is exposed as selected, and changing it applies and saves", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(screen.getByRole("button", { name: "Dark" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  test("pressing the selected theme again keeps it selected", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "System" }));
    expect(screen.getByRole("button", { name: "System" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

describe("about modal", () => {
  /** opens the about modal from the menu */
  async function openAbout(
    user: ReturnType<typeof userEvent.setup>,
  ): Promise<HTMLElement> {
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "About" }));
    return screen.getByRole("dialog", { name: "About" });
  }

  test("closes the popover and shows both versions", async () => {
    const user = renderFrame();
    const dialog = await openAbout(user);
    expect(screen.queryByRole("group", { name: "Theme" })).toBeNull();
    expect(within(dialog).getByText(appVersion)).toBeInTheDocument();
    expect(within(dialog).getByText(manifest.dataVersion)).toBeInTheDocument();
    expect(appVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("keeps the copyright line next to the wiktionary credit", async () => {
    const user = renderFrame();
    const dialog = await openAbout(user);
    const line = within(dialog).getByText(
      /Dictionary content by Wiktionary contributors/,
    );
    expect(line).toHaveTextContent("© 2026");
    expect(line).toHaveTextContent("CC BY-SA 4.0");
    const link = within(dialog).getByRole("link", { name: /odysseusdev/ });
    expect(link).toHaveAttribute("href", "https://github.com/odysseusdev");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("closes with the close button and hands focus back to the menu button", async () => {
    const user = renderFrame();
    const dialog = await openAbout(user);
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menuButton()).toHaveFocus();
  });

  test("closes with escape and hands focus back to the menu button", async () => {
    const user = renderFrame();
    await openAbout(user);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menuButton()).toHaveFocus();
  });

  test("closes when the scrim is tapped", async () => {
    // focus return after a scrim tap is checked in a real browser (e2e/menu.spec.ts), jsdom differs
    const user = renderFrame();
    await openAbout(user);
    const scrim = document.querySelector('[data-slot="dialog-overlay"]');
    expect(scrim).not.toBeNull();
    await user.click(scrim as HTMLElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("starts with focus inside and keeps the page behind it out of reach", async () => {
    // tabbing round the modal is checked in a real browser (e2e/menu.spec.ts). jsdom does not run
    // base ui's focus guards on the next animation frame the way a browser does.
    const user = renderFrame();
    const dialog = await openAbout(user);
    // base ui moves focus in asynchronously, so wait for it rather than assert straight away.
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByRole("banner")).toBeNull();
  });
});

describe("attributions modal", () => {
  test("shows the licence, the extraction credit and the note about written meanings", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(
      screen.getByRole("button", { name: "Attributions & licence" }),
    );
    const dialog = screen.getByRole("dialog", {
      name: "Attributions & licence",
    });
    expect(
      within(dialog).getByRole("link", {
        name: /Creative Commons Attribution-ShareAlike 4.0/,
      }),
    ).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by-sa/4.0/",
    );
    expect(
      within(dialog).getByRole("link", { name: /Wiktextract/ }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: /kaikki.org/ }),
    ).toBeInTheDocument();
    expect(dialog).toHaveTextContent(
      "Pattern meanings and root summaries are written for this app",
    );
  });

  test("closes the same ways and hands focus back to the menu button", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(
      screen.getByRole("button", { name: "Attributions & licence" }),
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menuButton()).toHaveFocus();
  });
});
