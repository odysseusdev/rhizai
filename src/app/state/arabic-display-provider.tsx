import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ARABIC_FONT_STORAGE_KEY,
  ARABIC_SIZE_STORAGE_KEY,
  type ArabicFont,
  type ArabicSizeChoice,
  parseArabicFont,
  parseArabicSize,
} from "./arabic-display";
import { readStoredValue, writeStoredValue } from "./safe-storage";

type ArabicDisplayContextValue = {
  font: ArabicFont;
  size: ArabicSizeChoice;
  setFont: (font: ArabicFont) => void;
  setSize: (size: ArabicSizeChoice) => void;
};

const ArabicDisplayContext = createContext<ArabicDisplayContextValue | null>(
  null,
);

type ArabicDisplayProviderProps = {
  children: ReactNode;
};

/**
 * holds the arabic face and text size, remembers them per device, and puts them on the page as `data-arabic-font` and
 * `data-arabic-size`, which the styles turn into the face and the scale for all arabic. the same attributes are set before
 * first paint by index.html, so a saved choice never flashes the default.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function ArabicDisplayProvider({
  children,
}: ArabicDisplayProviderProps): React.JSX.Element {
  const [font, setFontState] = useState<ArabicFont>(() =>
    parseArabicFont(readStoredValue(ARABIC_FONT_STORAGE_KEY)),
  );
  const [size, setSizeState] = useState<ArabicSizeChoice>(() =>
    parseArabicSize(readStoredValue(ARABIC_SIZE_STORAGE_KEY)),
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-arabic-font", font);
    document.documentElement.setAttribute("data-arabic-size", size);
  }, [font, size]);

  /**
   * sets the face and remembers it.
   * @param nextFont the face to use
   */
  function setFont(nextFont: ArabicFont): void {
    setFontState(nextFont);
    writeStoredValue(ARABIC_FONT_STORAGE_KEY, nextFont);
  }

  /**
   * sets the text size and remembers it.
   * @param nextSize the size to use
   */
  function setSize(nextSize: ArabicSizeChoice): void {
    setSizeState(nextSize);
    writeStoredValue(ARABIC_SIZE_STORAGE_KEY, nextSize);
  }

  return (
    <ArabicDisplayContext value={{ font, size, setFont, setSize }}>
      {children}
    </ArabicDisplayContext>
  );
}

/**
 * reads the arabic face and text size and the functions that change them.
 * @returns the current choices and their setters
 * @throws when used outside an ArabicDisplayProvider
 */
export function useArabicDisplay(): ArabicDisplayContextValue {
  const value: ArabicDisplayContextValue | null =
    useContext(ArabicDisplayContext);
  if (value === null) {
    throw new Error(
      "useArabicDisplay must be used inside an ArabicDisplayProvider",
    );
  }
  return value;
}
