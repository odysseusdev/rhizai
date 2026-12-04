import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { DictionaryProvider } from "@/data/dictionary-provider";

type DictionaryWrapperProps = {
  children: ReactNode;
  /** where the router starts */
  initialEntry?: string;
};

/**
 * what a test needs around a component that reads the dictionary: a fresh query client (so no caching leaks between tests),
 * the dictionary provider and a memory router.
 * @param props the wrapper props
 * @param props.children the component under test
 * @param props.initialEntry the starting url
 * @returns the wrapper element
 */
export function DictionaryWrapper({
  children,
  initialEntry = "/",
}: DictionaryWrapperProps): React.JSX.Element {
  const client: QueryClient = new QueryClient();
  return (
    <QueryClientProvider client={client}>
      <DictionaryProvider>
        <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
      </DictionaryProvider>
    </QueryClientProvider>
  );
}
