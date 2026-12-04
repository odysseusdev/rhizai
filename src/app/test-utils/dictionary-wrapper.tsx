import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { MemoryRouter } from "react-router";
import { DictionaryProvider } from "@/data/dictionary-provider";

type DictionaryProvidersProps = {
  children: ReactNode;
};

/**
 * what a test needs around a component that reads the dictionary: a fresh query client (so no caching leaks between tests)
 * and the dictionary provider. it goes inside the router when the test has its own.
 * @param props the wrapper props
 * @param props.children the component under test
 * @returns the wrapper element
 */
export function DictionaryProviders({
  children,
}: DictionaryProvidersProps): React.JSX.Element {
  const [client] = useState<QueryClient>(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <DictionaryProvider>{children}</DictionaryProvider>
    </QueryClientProvider>
  );
}

type DictionaryWrapperProps = DictionaryProvidersProps & {
  /** where the router starts */
  initialEntry?: string;
};

/**
 * the dictionary providers plus a memory router.
 * @param props the wrapper props
 * @param props.children the component under test
 * @param props.initialEntry the starting url
 * @returns the wrapper element
 */
export function DictionaryWrapper({
  children,
  initialEntry = "/",
}: DictionaryWrapperProps): React.JSX.Element {
  return (
    <MemoryRouter initialEntries={[initialEntry]}>
      <DictionaryProviders>{children}</DictionaryProviders>
    </MemoryRouter>
  );
}
