import { createContext, type ReactNode, useContext, useState } from "react";
import { toSimpleTransliteration } from "../../lib/transliteration/to-simple-transliteration";
import { readStoredValue, writeStoredValue } from "./safe-storage";
import {
  parseTransliterationStyle,
  TRANSLITERATION_STYLE_STORAGE_KEY,
  type TransliterationStyle,
} from "./transliteration-style";

type TransliterationStyleContextValue = {
  style: TransliterationStyle;
  setStyle: (style: TransliterationStyle) => void;
};

const TransliterationStyleContext =
  createContext<TransliterationStyleContextValue | null>(null);

type TransliterationStyleProviderProps = {
  children: ReactNode;
};

/**
 * holds the transliteration style and remembers it per device. there is no before-paint script: the style only changes
 * text React renders after load, so nothing flashes.
 * @param props the provider props
 * @param props.children the app
 * @returns the provider element
 */
export function TransliterationStyleProvider({
  children,
}: TransliterationStyleProviderProps): React.JSX.Element {
  const [style, setStyleState] = useState<TransliterationStyle>(() =>
    parseTransliterationStyle(
      readStoredValue(TRANSLITERATION_STYLE_STORAGE_KEY),
    ),
  );

  /**
   * sets the style and remembers it.
   * @param nextStyle the style to use
   */
  function setStyle(nextStyle: TransliterationStyle): void {
    setStyleState(nextStyle);
    writeStoredValue(TRANSLITERATION_STYLE_STORAGE_KEY, nextStyle);
  }

  return (
    <TransliterationStyleContext value={{ style, setStyle }}>
      {children}
    </TransliterationStyleContext>
  );
}

/**
 * reads the transliteration style and the function that changes it.
 * @returns the style and its setter
 * @throws when used outside a TransliterationStyleProvider
 */
export function useTransliterationStyle(): TransliterationStyleContextValue {
  const value: TransliterationStyleContextValue | null = useContext(
    TransliterationStyleContext,
  );
  if (value === null) {
    throw new Error(
      "useTransliterationStyle must be used inside a TransliterationStyleProvider",
    );
  }
  return value;
}

/**
 * gives a function that writes scholarly transliteration in the chosen style.
 * @returns the formatter
 */
export function useFormatTransliteration(): (scholarly: string) => string {
  const { style } = useTransliterationStyle();
  return (scholarly: string): string =>
    style === "simple" ? toSimpleTransliteration(scholarly) : scholarly;
}
