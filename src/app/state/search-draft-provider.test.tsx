import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import { describe, expect, test } from "vitest";
import { SearchDraftProvider, useSearchDraft } from "./search-draft-provider";

/** shows the draft and gives the test handles on it and on the address */
function Probe({
  onReady,
}: {
  onReady: (handles: {
    setDraft: (next: string) => void;
    navigate: (to: string) => void;
  }) => void;
}): React.JSX.Element {
  const { draft, setDraft } = useSearchDraft();
  const navigate = useNavigate();
  onReady({ setDraft, navigate: (to) => navigate(to, { replace: true }) });
  return <output>{draft}</output>;
}

/**
 * renders the probe in a provider and returns its handles.
 * @param path the starting address
 * @returns the handles
 */
function renderProbe(path: string): {
  setDraft: (next: string) => void;
  navigate: (to: string) => void;
} {
  let handles: ReturnType<typeof renderProbe> | undefined;
  render(
    <MemoryRouter initialEntries={[path]}>
      <SearchDraftProvider>
        <Probe
          onReady={(ready) => {
            handles = ready;
          }}
        />
      </SearchDraftProvider>
    </MemoryRouter>,
  );
  if (handles === undefined) {
    throw new Error("the probe did not render");
  }
  return handles;
}

describe("SearchDraftProvider", () => {
  test("starts with the text in the address", () => {
    renderProbe("/search?q=كتب");
    expect(screen.getByRole("status")).toHaveTextContent("كتب");
  });

  test("typing changes the draft at once", () => {
    const { setDraft } = renderProbe("/");
    act(() => setDraft("كت"));
    expect(screen.getByRole("status")).toHaveTextContent("كت");
  });

  test("a change from outside, such as the back button, replaces the draft", () => {
    const { setDraft, navigate } = renderProbe("/");
    act(() => setDraft("كت"));
    act(() => navigate("/search?q=كت"));
    act(() => navigate("/search?q=writer"));
    expect(screen.getByRole("status")).toHaveTextContent("writer");
  });
});
