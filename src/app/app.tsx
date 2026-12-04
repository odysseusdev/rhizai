import { BrowserRouter, Route, Routes } from "react-router";
import { DataVersionGate } from "@/components/data-version-gate";
import { Frame } from "@/components/frame";
import { Landing } from "@/routes/landing";
import { NotFound } from "@/routes/not-found";
import { ReadingModeProvider } from "@/state/reading-mode-provider";
import { ThemeProvider } from "@/state/theme-provider";
import manifest from "../../data/generated/manifest.json";

/**
 * the screens. landing stands alone, everything else sits in the frame.
 * @returns the routes element
 */
export function AppRoutes(): React.JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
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

/**
 * the app root: theme, data version check, reading mode, router and screens.
 * @returns the app element
 */
export function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <DataVersionGate manifest={manifest}>
        <ReadingModeProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ReadingModeProvider>
      </DataVersionGate>
    </ThemeProvider>
  );
}
