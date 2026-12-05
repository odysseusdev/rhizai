/** how each scholarly letter is written in the simple style. keys are lowercase, a capital in the source keeps a capital. */
const SIMPLE_LETTERS: Readonly<Record<string, string>> = {
  ā: "aa",
  ī: "ii",
  ū: "uu",
  ō: "oo",
  ē: "ee",
  ʔ: "2",
  ʾ: "2",
  "’": "2",
  ʕ: "3",
  ʿ: "3",
  "‘": "3",
  á: "a",
  í: "i",
  ú: "u",
  ḥ: "H",
  ṣ: "S",
  ḍ: "D",
  ṭ: "T",
  ẓ: "DH",
  ṯ: "th",
  ḏ: "dh",
  š: "sh",
  ḵ: "kh",
  ḡ: "gh",
  ž: "zh",
};

/**
 * writes scholarly transliteration (macrons, dots, `ʔ` and `ʕ`) with ordinary keyboard characters: long vowels doubled,
 * the glottal stop as `2` and ayn as `3` (curly quotes standing for them too), stress accents dropped, hard letters as capitals and soft digraphs in lowercase. a capital in the source
 * keeps a capital, and any character the table does not know is left as it is.
 * @param text transliteration in the scholarly style
 * @returns the same text in the simple style
 */
export function toSimpleTransliteration(text: string): string {
  let result = "";
  for (const character of text.normalize("NFC")) {
    const lower: string = character.toLowerCase();
    const simple: string | undefined = SIMPLE_LETTERS[lower];
    if (simple === undefined) {
      result += character;
    } else if (character !== lower) {
      result += simple.charAt(0).toUpperCase() + simple.slice(1);
    } else {
      result += simple;
    }
  }
  return result;
}
