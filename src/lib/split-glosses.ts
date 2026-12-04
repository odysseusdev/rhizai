/** how wiktionary words a gloss that points at another word or form instead of giving a meaning, such as "verbal noun of ..." */
const POINTER_GLOSS: RegExp =
  /^(?:verbal noun|active participle|passive participle|elative degree|female equivalent|instance noun|singulative|plural|feminine|masculine|dual|synonym|abbreviation|clipping|ellipsis|misspelling|alternative (?:form|spelling)|(?:obsolete|archaic|nonstandard|dated|rare) (?:form|spelling)|[a-z-]+ form|judeo-arabic spelling) of\b/i;

/**
 * splits a word's glosses into the plain meanings and the notes that only say how it relates to another word.
 * "book" is a meaning, "verbal noun of كَتَبَ (kataba) (form I)" is a note, and a beginner wants the meaning first.
 * @param glosses the word's glosses, in order
 * @returns the meanings and the notes, each in their original order
 */
export function splitGlosses(glosses: string[]): {
  meanings: string[];
  notes: string[];
} {
  return {
    meanings: glosses.filter((gloss) => !POINTER_GLOSS.test(gloss)),
    notes: glosses.filter((gloss) => POINTER_GLOSS.test(gloss)),
  };
}

/**
 * the one meaning to show for a word in a list: its first plain meaning, or its first gloss when every gloss is a note.
 * @param glosses the word's glosses, in order
 * @returns the gloss, or undefined when there are none
 */
export function plainGloss(glosses: string[]): string | undefined {
  return splitGlosses(glosses).meanings[0] ?? glosses[0];
}
