import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { App } from "./app";

test("renders the app root", () => {
  render(<App />);
  expect(screen.getByRole("main")).toHaveTextContent("rhizai");
});
