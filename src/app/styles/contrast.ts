/** lightness, chroma and hue of an oklch colour. lightness is 0 to 1, hue is in degrees. */
export type Oklch = {
  lightness: number;
  chroma: number;
  hue: number;
};

const OKLCH_PATTERN: RegExp =
  /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*(?:\/\s*[\d.]+%?\s*)?\)$/;

/**
 * parses an `oklch(L C H)` string. an alpha part is ignored.
 * @param value the css value, e.g. `oklch(98.5% 0.003 106)`
 * @returns the parsed colour, or null when the value is not an oklch colour
 */
export function parseOklch(value: string): Oklch | null {
  const match: RegExpMatchArray | null = OKLCH_PATTERN.exec(value.trim());
  if (match === null) {
    return null;
  }
  const [, lightnessText, percentSign, chromaText, hueText] = match;
  const lightnessNumber: number = Number(lightnessText);
  return {
    lightness: percentSign === "%" ? lightnessNumber / 100 : lightnessNumber,
    chroma: Number(chromaText),
    hue: Number(hueText),
  };
}

/**
 * converts an oklch colour to linear srgb, clamped to the gamut.
 * @param colour the oklch colour
 * @returns red, green and blue as linear values from 0 to 1
 */
function oklchToLinearSrgb(colour: Oklch): [number, number, number] {
  const hueRadians: number = (colour.hue * Math.PI) / 180;
  const a: number = colour.chroma * Math.cos(hueRadians);
  const b: number = colour.chroma * Math.sin(hueRadians);
  const l: number =
    (colour.lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m: number =
    (colour.lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s: number =
    (colour.lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  /**
   * @param channel a linear channel value
   * @returns the value held between 0 and 1
   */
  function clamp(channel: number): number {
    return Math.min(1, Math.max(0, channel));
  }
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

/**
 * relative luminance as wcag defines it.
 * @param colour the oklch colour
 * @returns luminance from 0 (black) to 1 (white)
 */
function relativeLuminance(colour: Oklch): number {
  const [red, green, blue] = oklchToLinearSrgb(colour);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/**
 * wcag contrast ratio between two colours.
 * @param first one colour
 * @param second the other colour
 * @returns the ratio, from 1 to 21, the same whichever way round the colours are given
 */
export function contrastRatio(first: Oklch, second: Oklch): number {
  const firstLuminance: number = relativeLuminance(first);
  const secondLuminance: number = relativeLuminance(second);
  const lighter: number = Math.max(firstLuminance, secondLuminance);
  const darker: number = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}

/** custom properties of one css block, by name without the leading dashes */
export type TokenBlock = Record<string, string>;

/**
 * reads the custom properties out of the top-level `:root` and `.dark` blocks of a token file.
 * @param css the token css. comments are ignored and blocks must not be nested.
 * @returns the properties of each block, keyed by selector
 */
export function parseTokenBlocks(css: string): Record<string, TokenBlock> {
  const withoutComments: string = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const blocks: Record<string, TokenBlock> = {};
  for (const blockMatch of withoutComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector: string = (blockMatch[1] ?? "").trim();
    const block: TokenBlock = blocks[selector] ?? {};
    for (const declaration of (blockMatch[2] ?? "").split(";")) {
      const separatorIndex: number = declaration.indexOf(":");
      if (separatorIndex === -1) {
        continue;
      }
      const name: string = declaration.slice(0, separatorIndex).trim();
      if (name.startsWith("--")) {
        block[name.slice(2)] = declaration.slice(separatorIndex + 1).trim();
      }
    }
    blocks[selector] = block;
  }
  return blocks;
}

/**
 * resolves a token to its final value, following `var(--other)` references.
 * @param name the token name without dashes
 * @param themeBlock the theme's own properties, checked first
 * @param baseBlock the base properties (`:root`), used when the theme does not set the token
 * @returns the final css value
 * @throws when a token is missing or the references loop
 */
export function resolveToken(
  name: string,
  themeBlock: TokenBlock,
  baseBlock: TokenBlock,
): string {
  let currentName: string = name;
  for (let depth = 0; depth < 20; depth += 1) {
    const value: string | undefined =
      themeBlock[currentName] ?? baseBlock[currentName];
    if (value === undefined) {
      throw new Error(
        `token --${currentName} is not defined (resolving --${name})`,
      );
    }
    const reference: RegExpMatchArray | null = /^var\(--([\w-]+)\)$/.exec(
      value,
    );
    if (reference === null) {
      return value;
    }
    currentName = reference[1] ?? "";
  }
  throw new Error(`token --${name} references itself`);
}
