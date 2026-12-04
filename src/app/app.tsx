import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { DataVersionGate } from "@/components/data-version-gate";
import { Frame } from "@/components/frame";
import { DictionaryProvider } from "@/data/dictionary-provider";
import { Landing } from "@/routes/landing";
import { NotFound } from "@/routes/not-found";
import { PatternScreen } from "@/routes/pattern";
import { RootScreen } from "@/routes/root";
import { SearchResultsScreen } from "@/routes/search-results";
import { WordScreen } from "@/routes/word";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { SearchDraftProvider } from "@/state/search-draft-provider";
import { ThemeProvider } from "@/state/theme-provider";
import { useScrollRestoration } from "@/state/use-scroll-restoration";
import manifest from "../../data/generated/manifest.json";

/**
 * the screens. landing stands alone, everything else sits in the frame.
 * @returns the routes element
 */
export function AppRoutes(): React.JSX.Element {
  useScrollRestoration();
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/search" element={<SearchResultsScreen />} />
      <Route path="/word/:lemmaId" element={<WordScreen />} />
      <Route path="/root/:rootId" element={<RootScreen />} />
      <Route path="/pattern/:patternId" element={<PatternScreen />} />
      <Route
        path="*"
        element={
          <Frame>
            <NotFound />
          </Frame>
        }
      />
    </Routes>
  );
}

/** one client for the whole visit. the dictionary queries set their own caching. */
const queryClient: QueryClient = new QueryClient();

/**
 * the app root: theme, data version check, reading mode, router and screens.
 * @returns the app element
 */
export function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <DataVersionGate manifest={manifest}>
        <ReadingModeProvider>
          <QueryClientProvider client={queryClient}>
            <DictionaryProvider>
              <BrowserRouter>
                <SearchDraftProvider>
                  <AppRoutes />
                </SearchDraftProvider>
              </BrowserRouter>
            </DictionaryProvider>
          </QueryClientProvider>
        </ReadingModeProvider>
      </DataVersionGate>
    </ThemeProvider>
  );
}
