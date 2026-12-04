import { BrowserRouter, Route, Routes } from "react-router";
import { Frame } from "@/components/frame";
import { Landing } from "@/routes/landing";
import { NotFound } from "@/routes/not-found";
import { ThemeProvider } from "@/state/theme-provider";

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
 * the app root: theme, router and screens.
 * @returns the app element
 */
export function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ThemeProvider>
  );
}
