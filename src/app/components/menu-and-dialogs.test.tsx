import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, test } from "vitest";
import manifest from "../../../data/generated/manifest.json";
import { version as appVersion } from "../../../package.json";
import { ArabicDisplayProvider } from "../state/arabic-display-provider";
import { READING_MODE_STORAGE_KEY } from "../state/reading-mode";
import { ReadingModeProvider } from "../state/reading-mode-provider";
import { THEME_STORAGE_KEY } from "../state/theme";
import { ThemeProvider } from "../state/theme-provider";
import { TransliterationStyleProvider } from "../state/transliteration-style-provider";
import { DictionaryProviders } from "../test-utils/dictionary-wrapper";
import { Frame } from "./frame";

/** @returns the frame, with the providers it needs, ready to use */
function renderFrame(): ReturnType<typeof userEvent.setup> {
  render(
    <MemoryRouter>
      <DictionaryProviders>
        <ThemeProvider>
          <ArabicDisplayProvider>
            <TransliterationStyleProvider>
              <ReadingModeProvider>
                <Frame />
              </ReadingModeProvider>
            </TransliterationStyleProvider>
          </ArabicDisplayProvider>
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
  document.documentElement.removeAttribute("data-arabic-font");
  document.documentElement.removeAttribute("data-arabic-size");
});

describe("menu popover", () => {
  test("opens with focus inside and shows its four rows in order", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    const popover = document.querySelector('[data-slot="popover-content"]');
    expect(popover).not.toBeNull();
    expect(popover).toContainElement(document.activeElement as HTMLElement);
    expect(
      within(popover as HTMLElement)
        .getAllByRole("button")
        .map((row) => row.textContent),
    ).toEqual(["Settings", "About", "Support", "Attributions & licence"]);
    expect(screen.queryByRole("group", { name: "Theme" })).toBeNull();
  });

  test("each row opens its own modal and closes the popover", async () => {
    const user = renderFrame();
    for (const [row, title] of [
      ["Settings", "Settings"],
      ["About", "About"],
      ["Support", "Support rhizai"],
      ["Attributions & licence", "Attributions & licence"],
    ]) {
      await user.click(menuButton());
      await user.click(screen.getByRole("button", { name: row }));
      const dialog = screen.getByRole("dialog", { name: title });
      expect(
        document.querySelector('[data-slot="popover-content"]'),
      ).toBeNull();
      await user.click(within(dialog).getByRole("button", { name: "Close" }));
    }
  });

  test("escape closes it and focus goes back to the menu button", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Settings" })).toBeNull();
    expect(menuButton()).toHaveFocus();
  });

  test("tapping outside closes it", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(document.body);
    expect(screen.queryByRole("button", { name: "Settings" })).toBeNull();
  });
});

describe("settings modal", () => {
  /** opens the settings modal from the menu */
  async function openSettings(
    user: ReturnType<typeof userEvent.setup>,
  ): Promise<HTMLElement> {
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "Settings" }));
    return screen.getByRole("dialog", { name: "Settings" });
  }

  test("shows both sections and the saved-on-device note", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    expect(
      within(dialog).getByRole("heading", { name: "Appearance" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("heading", { name: "Reading" }),
    ).toBeInTheDocument();
    expect(dialog).toHaveTextContent("Settings are saved on this device.");
  });

  test("the current theme is exposed as selected, and changing it applies and saves", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const theme = within(within(dialog).getByRole("group", { name: "Theme" }));
    expect(theme.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(theme.getByRole("button", { name: "Dark" }));
    expect(theme.getByRole("button", { name: "Dark" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(theme.getByRole("button", { name: "Light" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(document.documentElement).toHaveClass("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  test("pressing the selected theme again keeps it selected", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const light = within(dialog).getByRole("button", { name: "Light" });
    await user.click(light);
    expect(light).toHaveAttribute("aria-pressed", "true");
  });

  test("the reading mode here and the bottom bar button are one setting", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const mode = within(
      within(dialog).getByRole("group", { name: "Reading mode" }),
    );
    expect(mode.getByRole("button", { name: "Full" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(mode.getByRole("button", { name: "Bare" }));
    expect(window.localStorage.getItem(READING_MODE_STORAGE_KEY)).toBe("bare");
    // the button sits behind the modal, so look for it without the accessibility filter
    expect(
      screen.getByRole("button", { name: "Reading mode: Bare", hidden: true }),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Bare" }),
    );
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "Settings" }));
    expect(
      within(screen.getByRole("dialog", { name: "Settings" })).getByRole(
        "button",
        { name: "Full" },
      ),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("the preview follows the reading mode", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const preview = within(
      within(dialog).getByRole("region", { name: "Preview" }),
    );
    expect(preview.getByText("الْعَرَبِيّ")).toBeInTheDocument();
    expect(preview.getByText("al-ʿarabī")).toBeInTheDocument();
    expect(preview.getByText("Arabic, Arab")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Vowels" }));
    expect(preview.getByText("الْعَرَبِيّ")).toBeInTheDocument();
    expect(preview.queryByText("al-ʿarabī")).toBeNull();

    await user.click(within(dialog).getByRole("button", { name: "Bare" }));
    expect(preview.getByText("العربي")).toBeInTheDocument();
    expect(preview.queryByText("al-ʿarabī")).toBeNull();
  });

  test("the arabic font and size apply to the page and are saved", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const font = within(
      within(dialog).getByRole("group", { name: "Arabic font" }),
    );
    expect(font.getByRole("button", { name: "Noto" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(font.getByRole("button", { name: "Amiri" }));
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-font",
      "amiri",
    );
    expect(window.localStorage.getItem("rhizai-arabic-font")).toBe("amiri");
    // pressing the selected one again keeps it
    await user.click(font.getByRole("button", { name: "Amiri" }));
    expect(font.getByRole("button", { name: "Amiri" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    const size = within(
      within(dialog).getByRole("group", { name: "Arabic text size" }),
    );
    expect(size.getByRole("button", { name: "Standard" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(size.getByRole("button", { name: "Larger" }));
    expect(document.documentElement).toHaveAttribute(
      "data-arabic-size",
      "larger",
    );
    expect(window.localStorage.getItem("rhizai-arabic-size")).toBe("larger");
  });

  test("the transliteration style applies, is saved and drives the preview", async () => {
    const user = renderFrame();
    const dialog = await openSettings(user);
    const group = within(
      within(dialog).getByRole("group", { name: "Transliteration" }),
    );
    expect(group.getByRole("button", { name: "kātib" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    const preview = within(
      within(dialog).getByRole("region", { name: "Preview" }),
    );
    expect(preview.getByText("al-ʿarabī")).toBeInTheDocument();

    await user.click(group.getByRole("button", { name: "kaatib" }));
    expect(window.localStorage.getItem("rhizai-transliteration-style")).toBe(
      "simple",
    );
    expect(preview.getByText("al-3arabii")).toBeInTheDocument();
    // pressing the selected one again keeps it
    await user.click(group.getByRole("button", { name: "kaatib" }));
    expect(group.getByRole("button", { name: "kaatib" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("simple saved: the option opens pressed", async () => {
    window.localStorage.setItem("rhizai-transliteration-style", "simple");
    const user = renderFrame();
    const dialog = await openSettings(user);
    const group = within(
      within(dialog).getByRole("group", { name: "Transliteration" }),
    );
    expect(group.getByRole("button", { name: "kaatib" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("closes with escape and hands focus back to the menu button", async () => {
    const user = renderFrame();
    await openSettings(user);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menuButton()).toHaveFocus();
  });
});

describe("settings and support close on a scrim tap", () => {
  test.each([
    ["Settings", "Settings"],
    ["Support", "Support rhizai"],
  ])("%s", async (row, title) => {
    // focus return after a scrim tap is checked in a real browser (e2e/menu.spec.ts), jsdom differs
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: row }));
    expect(screen.getByRole("dialog", { name: title })).toBeInTheDocument();
    const scrim = document.querySelector('[data-slot="dialog-overlay"]');
    expect(scrim).not.toBeNull();
    await user.click(scrim as HTMLElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("support modal", () => {
  test("links to wikimedia first, then to the two ways to support the app", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "Support" }));
    const dialog = screen.getByRole("dialog", { name: "Support rhizai" });
    const links = within(dialog).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://donate.wikimedia.org/",
      "https://github.com/sponsors/odysseusdev?frequency=one-time",
      "https://ko-fi.com/odysseusdev#linkModal",
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(
      within(dialog).getByRole("link", { name: /Donate to Wikimedia/ }),
    ).toHaveClass("bg-primary");
    for (const outlined of ["Sponsor", "Ko-fi"]) {
      expect(
        within(dialog).getByRole("link", { name: new RegExp(outlined) }),
      ).not.toHaveClass("bg-primary");
    }
    // the visible label is "Sponsor", and screen readers hear where it goes. the name still starts with the visible text.
    expect(
      within(dialog).getByRole("link", {
        name: /^Sponsor on GitHub/,
      }),
    ).toBeInTheDocument();
    expect(dialog).toHaveTextContent("Want to support rhizai itself?");
  });

  test("closes with the close button and hands focus back to the menu button", async () => {
    const user = renderFrame();
    await user.click(menuButton());
    await user.click(screen.getByRole("button", { name: "Support" }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(menuButton()).toHaveFocus();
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
    expect(document.querySelector('[data-slot="popover-content"]')).toBeNull();
    expect(within(dialog).getByText(`v${appVersion}`)).toBeInTheDocument();
    expect(within(dialog).getByText(manifest.dataVersion)).toBeInTheDocument();
    expect(appVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test("keeps the copyright line next to the wiktionary credit", async () => {
    const user = renderFrame();
    const dialog = await openAbout(user);
    const line = within(dialog).getByText(
      /Dictionary content by Wiktionary contributors/,
    );
    expect(line).toHaveTextContent(`© ${new Date().getFullYear()}`);
    expect(line).toHaveTextContent("CC BY-SA 4.0");
    const link = within(dialog).getByRole("link", { name: /odysseusdev/ });
    expect(link).toHaveAttribute("href", "https://github.com/odysseusdev");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("links to the source code and the releases, side by side, in new tabs", async () => {
    const user = renderFrame();
    const dialog = await openAbout(user);
    expect(
      within(dialog).getByRole("heading", { name: "Source" }),
    ).toBeInTheDocument();
    for (const [name, href] of [
      ["Source code", "https://github.com/odysseusdev/rhizai"],
      ["Releases", "https://github.com/odysseusdev/rhizai/releases"],
    ] as const) {
      const link = within(dialog).getByRole("link", { name: new RegExp(name) });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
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
