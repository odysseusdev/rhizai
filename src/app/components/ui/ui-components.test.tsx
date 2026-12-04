import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

describe("shadcn components render and behave", () => {
  test("popover opens from its trigger and closes on escape", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>open menu</PopoverTrigger>
        <PopoverContent>menu body</PopoverContent>
      </Popover>,
    );
    expect(screen.queryByText("menu body")).toBeNull();
    await user.click(screen.getByRole("button", { name: "open menu" }));
    expect(screen.getByText("menu body")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("menu body")).toBeNull();
  });

  test("dialog opens as a named dialog and closes on escape", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>open about</DialogTrigger>
        <DialogContent>
          <DialogTitle>about</DialogTitle>
          <DialogDescription>about body</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "open about" }));
    expect(screen.getByRole("dialog", { name: "about" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("toggle group exposes which item is pressed", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup defaultValue={["light"]} aria-label="theme">
        <ToggleGroupItem value="light">light</ToggleGroupItem>
        <ToggleGroupItem value="dark">dark</ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("button", { name: "light" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(screen.getByRole("button", { name: "dark" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "light" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
