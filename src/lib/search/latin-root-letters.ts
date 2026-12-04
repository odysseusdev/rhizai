/** how each arabic letter is written in the latin form shown under a root */
const LATIN_LETTERS: Readonly<Record<string, string>> = {
  ء: "ʾ",
  ا: "ʾ",
  أ: "ʾ",
  إ: "ʾ",
  ؤ: "ʾ",
  ئ: "ʾ",
  ب: "b",
  ت: "t",
  ث: "th",
  ج: "j",
  ح: "ḥ",
  خ: "kh",
  د: "d",
  ذ: "dh",
  ر: "r",
  ز: "z",
  س: "s",
  ش: "sh",
  ص: "ṣ",
  ض: "ḍ",
  ط: "ṭ",
  ظ: "ẓ",
  ع: "ʿ",
  غ: "gh",
  ف: "f",
  ق: "q",
  ك: "k",
  ل: "l",
  م: "m",
  ن: "n",
  ه: "h",
  و: "w",
  ي: "y",
  ى: "y",
};

/**
 * writes a root's letters in latin script, joined with hyphens, such as `k-t-b`.
 * @param letters the root letters separated by spaces, such as `ك ت ب`
 * @returns the latin form. a letter not in the table is kept as it is.
 */
export function latinRootLetters(letters: string): string {
  return letters
    .split(" ")
    .filter((letter) => letter !== "")
    .map((letter) => LATIN_LETTERS[letter] ?? letter)
    .join("-");
}
