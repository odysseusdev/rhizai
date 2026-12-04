import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test } from "vitest";
import { READING_MODE_STORAGE_KEY } from "@/state/reading-mode";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { Arabic } from "./arabic";
import { ReadingModeButton } from "./reading-mode-button";

/** @returns the button with a sample word that follows the mode */
function renderButton(): ReturnType<typeof userEvent.setup> {
  render(
    <ReadingModeProvider>
      <ReadingModeButton />
      <Arabic size="row">كَاتِب</Arabic>
    </ReadingModeProvider>,
  );
  return userEvent.setup();
}

describe("ReadingModeButton", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  test("is named for the current mode, shows its label and has a 44px target", () => {
    renderButton();
    const button: HTMLElement = screen.getByRole("button", {
      name: "Reading mode: Full",
    });
    expect(button).toHaveTextContent("Full");
    expect(button).toHaveClass("size-14");
  });

  test("cycles full, vowels, bare and back, renaming itself each time", async () => {
    const user = renderButton();
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    expect(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    );
    expect(
      screen.getByRole("button", { name: "Reading mode: Bare" }),
    ).toHaveTextContent("Bare");
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Bare" }),
    );
    expect(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    ).toBeInTheDocument();
  });

  test("announces the new mode politely after a press, and nothing before", async () => {
    const user = renderButton();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Reading mode: Vowels",
    );
  });

  test("changes the arabic on the page and stores the mode", async () => {
    const user = renderButton();
    expect(screen.getByText("كَاتِب")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Full" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Reading mode: Vowels" }),
    );
    expect(screen.getByText("كاتب")).toBeInTheDocument();
    expect(window.localStorage.getItem(READING_MODE_STORAGE_KEY)).toBe("bare");
  });
});
