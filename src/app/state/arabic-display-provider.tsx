import { createContext, type ReactNode, useContext, useEffect } from "react";
import {
  ARABIC_FONT_SETTING,
  ARABIC_SIZE_SETTING,
  type ArabicFont,
  type ArabicSizeChoice,
} from "./arabic-display";
import { useStoredSetting } from "./stored-setting";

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
  const [font, setFont] = useStoredSetting(ARABIC_FONT_SETTING);
  const [size, setSize] = useStoredSetting(ARABIC_SIZE_SETTING);

  useEffect(() => {
    document.documentElement.setAttribute("data-arabic-font", font);
    document.documentElement.setAttribute("data-arabic-size", size);
  }, [font, size]);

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
