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
  /** picks a mode directly, as the settings control does */
  chooseMode: (mode: ReadingMode) => void;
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

  /**
   * sets a mode and remembers it.
   * @param nextMode the mode to use
   */
  function chooseMode(nextMode: ReadingMode): void {
    setMode(nextMode);
    writeStoredValue(READING_MODE_STORAGE_KEY, nextMode);
  }

  return (
    <ReadingModeContext value={{ mode, cycleMode, chooseMode }}>
      {children}
    </ReadingModeContext>
  );
}

/**
 * reads the reading mode and the functions that change it.
 * @returns the current mode, `cycleMode` and `chooseMode`
 * @throws when used outside a ReadingModeProvider
 */
export function useReadingMode(): ReadingModeContextValue {
  const value: ReadingModeContextValue | null = useContext(ReadingModeContext);
  if (value === null) {
    throw new Error("useReadingMode must be used inside a ReadingModeProvider");
  }
  return value;
}
