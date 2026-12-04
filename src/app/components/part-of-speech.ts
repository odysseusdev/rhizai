/** plain names for the part-of-speech codes in the data. anything not listed is shown as it is. */
const PART_OF_SPEECH_NAMES: Readonly<Record<string, string>> = {
  adj: "adjective",
  adv: "adverb",
  conj: "conjunction",
  det: "determiner",
  intj: "interjection",
  num: "number",
  prep: "preposition",
  prep_phrase: "prepositional phrase",
  pron: "pronoun",
  punct: "punctuation",
  abbrev: "abbreviation",
};

/**
 * the name of a part of speech for people, such as `adjective` for `adj`.
 * @param code the code in the data
 * @returns the name
 */
export function partOfSpeechName(code: string): string {
  return PART_OF_SPEECH_NAMES[code] ?? code;
}
