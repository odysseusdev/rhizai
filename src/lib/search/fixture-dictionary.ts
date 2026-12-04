import type { DictionaryData, FormCandidate } from "../schema";

/** forms keys are kept in code-unit order, like the real file, so prefix search can binary search them */
function sortedForms(
  entries: Record<string, FormCandidate[]>,
): Record<string, FormCandidate[]> {
  return Object.fromEntries(
    Object.entries(entries).sort(([left], [right]) =>
      left < right ? -1 : left > right ? 1 : 0,
    ),
  );
}

/**
 * a tiny hand-written dictionary around the root ك ت ب, for tests.
 * it has a root with a gloss and one without, words with no root and no pattern, and member order that is not form I first, like the real data.
 */
export const FIXTURE_DICTIONARY: DictionaryData = {
  lemmas: [
    {
      headword: "كَتَبَ",
      partOfSpeech: "verb",
      glosses: ["to write"],
      transliteration: "kataba",
      rootId: 0,
      patternId: 0,
      pageTitle: "كتب",
    },
    {
      headword: "كُتُب",
      partOfSpeech: "noun",
      glosses: ["books"],
      transliteration: "kutub",
      rootId: 0,
      patternId: 1,
      pageTitle: "كتب",
    },
    {
      headword: "كَاتِب",
      partOfSpeech: "noun",
      glosses: ["writer", "author"],
      transliteration: "kātib",
      rootId: 0,
      patternId: 2,
      pageTitle: "كاتب",
    },
    {
      headword: "كِتَاب",
      partOfSpeech: "noun",
      glosses: ["book"],
      transliteration: "kitāb",
      rootId: 0,
      pageTitle: "كتاب",
    },
    {
      headword: "مَكْتَب",
      partOfSpeech: "noun",
      glosses: ["office", "desk"],
      transliteration: "maktab",
      rootId: 0,
      patternId: 3,
      pageTitle: "مكتب",
    },
    {
      headword: "شَاي",
      partOfSpeech: "noun",
      glosses: ["tea"],
      transliteration: "shāy",
    },
    {
      headword: "دَرَسَ",
      partOfSpeech: "verb",
      glosses: ["to study"],
      transliteration: "darasa",
      rootId: 1,
      patternId: 0,
      pageTitle: "درس",
    },
    {
      headword: "دَارِس",
      partOfSpeech: "noun",
      glosses: ["student"],
      transliteration: "dāris",
      rootId: 1,
      patternId: 2,
      pageTitle: "دارس",
    },
  ],
  roots: [
    { letters: "ك ت ب", memberIds: [4, 3, 2, 0, 1], gloss: "writing" },
    { letters: "د ر س", memberIds: [7, 6] },
  ],
  patterns: [
    { template: "فَعَلَ", meaning: "to do the action", exampleIds: [0, 6] },
    { template: "فُعُل", meaning: "a plural pattern", exampleIds: [1] },
    { template: "فَاعِل", meaning: "the doer", exampleIds: [2, 7] },
    { template: "مَفْعَل", meaning: "place of", exampleIds: [4] },
  ],
  labels: ["plural", "masculine plural"],
  forms: sortedForms({
    كتب: [[0], [1]],
    كتاب: [[3]],
    كاتب: [[2]],
    كاتبون: [[2, 0]],
    مكتب: [[4]],
    شاي: [[5]],
    درس: [[6]],
    دارس: [[7]],
  }),
};
