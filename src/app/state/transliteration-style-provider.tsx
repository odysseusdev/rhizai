import { createContext, type ReactNode, useContext } from "react";
import { toSimpleTransliteration } from "../../lib/transliteration/to-simple-transliteration";
import { useStoredSetting } from "./stored-setting";
import {
  TRANSLITERATION_STYLE_SETTING,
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
  const [style, setStyle] = useStoredSetting(TRANSLITERATION_STYLE_SETTING);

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
