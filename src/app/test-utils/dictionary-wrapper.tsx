import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { MemoryRouter } from "react-router";
import { DictionaryProvider } from "@/data/dictionary-provider";
import { RecentSearchesProvider } from "@/state/recent-searches-provider";
import { SearchDraftProvider } from "@/state/search-draft-provider";
import { ToastProvider } from "@/state/toast-provider";

type DictionaryProvidersProps = {
  children: ReactNode;
};

/**
 * what a test needs around a component that reads the dictionary: a fresh query client (so no caching leaks between tests)
 * the dictionary provider, the recent searches and the shared search draft. it goes inside the router when the test has its own.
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
      <DictionaryProvider>
        <RecentSearchesProvider>
          <SearchDraftProvider>
            <ToastProvider>{children}</ToastProvider>
          </SearchDraftProvider>
        </RecentSearchesProvider>
      </DictionaryProvider>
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
