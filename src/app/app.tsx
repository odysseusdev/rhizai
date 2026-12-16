import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { DataVersionGate } from "@/components/data-version-gate";
import { Frame } from "@/components/frame";
import { NotFound } from "@/components/not-found";
import { DictionaryProvider } from "@/data/dictionary-provider";
import { EntryRoute } from "@/routes/entry-route";
import { Landing } from "@/routes/landing";
import { SEARCH_PATH } from "@/routes/paths";
import { SearchResultsScreen } from "@/routes/search-results";
import { ArabicDisplayProvider } from "@/state/arabic-display-provider";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { RecentSearchesProvider } from "@/state/recent-searches-provider";
import { SearchDraftProvider } from "@/state/search-draft-provider";
import { ThemeProvider } from "@/state/theme-provider";
import { ToastProvider } from "@/state/toast-provider";
import { TransliterationStyleProvider } from "@/state/transliteration-style-provider";
import { useScrollRestoration } from "@/state/use-scroll-restoration";
import { useSearchShortcut } from "@/state/use-search-shortcut";
import manifest from "../../data/generated/manifest.json";

/**
 * the screens. landing stands alone, everything else sits in the frame. the page-wide search shortcut is mounted here.
 * @returns the routes element
 */
export function AppRoutes(): React.JSX.Element {
  useScrollRestoration();
  useSearchShortcut();
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path={SEARCH_PATH} element={<SearchResultsScreen />} />
      <Route path="/word/:lemmaId" element={<EntryRoute kind="word" />} />
      <Route path="/root/:rootId" element={<EntryRoute kind="root" />} />
      <Route
        path="/pattern/:patternId"
        element={<EntryRoute kind="pattern" />}
      />
      <Route
        path="*"
        element={
          <Frame>
            <NotFound kind="page" />
          </Frame>
        }
      />
    </Routes>
  );
}

/** one client for the whole visit. the dictionary queries set their own caching. */
const queryClient: QueryClient = new QueryClient();

/**
 * the app root: theme, data version check, reading mode, router, recent searches, the toast chip and screens.
 * @returns the app element
 */
export function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <DataVersionGate manifest={manifest}>
        <ArabicDisplayProvider>
          <TransliterationStyleProvider>
            <ReadingModeProvider>
              <QueryClientProvider client={queryClient}>
                <DictionaryProvider>
                  <BrowserRouter>
                    <RecentSearchesProvider>
                      <SearchDraftProvider>
                        <ToastProvider>
                          <AppRoutes />
                        </ToastProvider>
                      </SearchDraftProvider>
                    </RecentSearchesProvider>
                  </BrowserRouter>
                </DictionaryProvider>
              </QueryClientProvider>
            </ReadingModeProvider>
          </TransliterationStyleProvider>
        </ArabicDisplayProvider>
      </DataVersionGate>
    </ThemeProvider>
  );
}
