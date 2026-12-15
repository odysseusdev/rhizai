import { normalise } from "./arabic/normalise";
import type { DictionaryData } from "./schema";
import { splitGlosses } from "./split-glosses";

/** where a word sits in a root's list, lowest first. the order of the keys is the order of the list. */
type MemberRank = {
  /** 0 for a word with a plain meaning, 1 for a word that only points at another word */
  tier: number;
  /** 0 for the basic verb, 1 for words that are not verbs, 2 for the other verbs */
  kind: number;
  /** the word's pattern id for the other verbs, so they keep the pattern table's form order. words with no pattern go last. */
  patternOrder: number;
  /** the word's place in the data, so words that rank the same keep the data's order */
  position: number;
};

/**
 * the root's basic verb: the verb with the fewest letters, since form I is the shortest and the data does not mark
 * verb forms. form II adds a doubled letter that the search spelling drops, so it ties with form I. a tie goes to the
 * verb whose pattern comes first in the pattern table (the table is in form order), then to the one listed first.
 * the root's word list starts with it and `baseWordOfRoot` opens on it, so the two always agree.
 * @param data the loaded dictionary
 * @param memberIds the root's words
 * @returns the lemma id, or undefined when the root has no verb
 */
export function basicVerbId(
  data: DictionaryData,
  memberIds: readonly number[],
): number | undefined {
  let best:
    | { lemmaId: number; length: number; patternOrder: number }
    | undefined;
  for (const lemmaId of memberIds) {
    const lemma = data.lemmas[lemmaId];
    if (lemma?.partOfSpeech !== "verb") {
      continue;
    }
    const length: number = normalise(lemma.headword).length;
    const patternOrder: number = lemma.patternId ?? Number.MAX_SAFE_INTEGER;
    if (
      best === undefined ||
      length < best.length ||
      (length === best.length && patternOrder < best.patternOrder)
    ) {
      best = { lemmaId, length, patternOrder };
    }
  }
  return best?.lemmaId;
}

/**
 * puts a root's words in the order a learner wants to read them. words with a plain meaning come before words that
 * only say "verbal noun of ...". among those, the basic verb is first, then words that are not verbs, then the other
 * verbs in the order of their forms. words that rank the same keep the order the data gives them.
 * the data has no frequency, so this is a tidier order and not a "most common first" one.
 * @param data the loaded dictionary
 * @param memberIds the root's words, as the data lists them
 * @returns a new array of the same ids, in reading order
 */
export function orderRootMembers(
  data: DictionaryData,
  memberIds: readonly number[],
): number[] {
  const basicVerb: number | undefined = basicVerbId(data, memberIds);
  const ranked: { lemmaId: number; rank: MemberRank }[] = memberIds.map(
    (lemmaId, position) => {
      const lemma = data.lemmas[lemmaId];
      const hasPlainMeaning: boolean =
        lemma !== undefined && splitGlosses(lemma.glosses).meanings.length > 0;
      const isVerb: boolean = lemma?.partOfSpeech === "verb";
      return {
        lemmaId,
        rank: {
          tier: hasPlainMeaning ? 0 : 1,
          kind: lemmaId === basicVerb ? 0 : isVerb ? 2 : 1,
          patternOrder:
            isVerb && lemma?.patternId !== undefined
              ? lemma.patternId
              : Number.MAX_SAFE_INTEGER,
          position,
        },
      };
    },
  );

  return ranked
    .sort(
      (left, right) =>
        left.rank.tier - right.rank.tier ||
        left.rank.kind - right.rank.kind ||
        left.rank.patternOrder - right.rank.patternOrder ||
        left.rank.position - right.rank.position,
    )
    .map((entry) => entry.lemmaId);
}
