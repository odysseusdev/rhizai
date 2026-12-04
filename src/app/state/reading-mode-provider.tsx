import { createContext, type ReactNode, useContext, useState } from "react";
import {
  nextReadingMode,
  parseReadingMode,
  READING_MODE_STORAGE_KEY,
  type ReadingMode,
} from "./reading-mode";
import { readStoredValue, writeStoredValue } from "./safe-storage";

type ReadingModeContextValue = {
  mode: ReadingMode;
  cycleMode: () => void;
};

const ReadingModeContext = createContext<ReadingModeContextValue | null>(null);

type ReadingModeProviderProps = {
  children: ReactNode;
};

/**
 * holds the reading mode for all arabic in the app and remembers it per device.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function ReadingModeProvider({
  children,
}: ReadingModeProviderProps): React.JSX.Element {
  const [mode, setMode] = useState<ReadingMode>(() =>
    parseReadingMode(readStoredValue(READING_MODE_STORAGE_KEY)),
  );

  /** moves to the next mode and remembers it */
  function cycleMode(): void {
    const nextMode: ReadingMode = nextReadingMode(mode);
    setMode(nextMode);
    writeStoredValue(READING_MODE_STORAGE_KEY, nextMode);
  }

  return (
    <ReadingModeContext value={{ mode, cycleMode }}>
      {children}
    </ReadingModeContext>
  );
}

/**
 * reads the reading mode and the function that cycles it.
 * @returns the current mode and `cycleMode`
 * @throws when used outside a ReadingModeProvider
 */
export function useReadingMode(): ReadingModeContextValue {
  const value: ReadingModeContextValue | null = useContext(ReadingModeContext);
  if (value === null) {
    throw new Error("useReadingMode must be used inside a ReadingModeProvider");
  }
  return value;
}
