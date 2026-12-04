/** a particle or pronoun that can be written onto a word, and what it means in English */
type Clitic = {
  /** the letters, in the normalised spelling */
  text: string;
  /** a short English meaning, such as "in the". empty for nothing. */
  meaning: string;
};

/** the shortest stem worth looking up, so a split never leaves one stray letter */
const MIN_STEM_LENGTH: number = 2;

/** a split that takes particles off the front and a pronoun off the back has taken three letters or more, and needs a longer stem, since short stems are mostly chance */
const MIN_STEM_LENGTH_BOTH_ENDS: number = 3;

/** a conjunction that can open a word: nothing, and, or so */
const CONJUNCTIONS: Clitic[] = [
  { text: "", meaning: "" },
  { text: "و", meaning: "and" },
  { text: "ف", meaning: "so" },
];

/** what can follow the conjunction: nothing, one preposition, the article, both, or the future marker */
const PARTICLES: Clitic[] = [
  { text: "", meaning: "" },
  { text: "ب", meaning: "in" },
  { text: "ك", meaning: "like" },
  { text: "ل", meaning: "for" },
  { text: "ال", meaning: "the" },
  { text: "بال", meaning: "in the" },
  { text: "كال", meaning: "like the" },
  // ل and ال join as لل, so the stem is left without its article
  { text: "لل", meaning: "for the" },
  { text: "س", meaning: "will" },
];

/** the pronouns that can end a word, and nothing. longer ones are tried as well as the short ones they end with. */
const PRONOUNS: Clitic[] = [
  { text: "", meaning: "" },
  { text: "ي", meaning: "my or me" },
  { text: "ني", meaning: "me" },
  { text: "نا", meaning: "our or us" },
  { text: "ك", meaning: "your or you" },
  { text: "كما", meaning: "your or you" },
  { text: "كم", meaning: "your or you" },
  { text: "كن", meaning: "your or you" },
  { text: "ه", meaning: "his or him" },
  { text: "ها", meaning: "her" },
  { text: "هما", meaning: "their or them" },
  { text: "هم", meaning: "their or them" },
  { text: "هن", meaning: "their or them" },
];

/** every front a word can have: a conjunction then a particle, with its English meaning. nothing at all comes first. */
const FRONTS: Clitic[] = CONJUNCTIONS.flatMap((conjunction) =>
  PARTICLES.map((particle) => ({
    text: conjunction.text + particle.text,
    meaning: [conjunction.meaning, particle.meaning]
      .filter((part) => part !== "")
      .join(" "),
  })),
).filter(
  (front, position, fronts) =>
    fronts.findIndex((other) => other.text === front.text) === position,
);

/** one way of reading a query as a stem with something attached */
export type CliticSplit = {
  /** what was taken off the front, such as `وال`. empty when nothing was. */
  prefix: string;
  /** its English meaning, such as "and the" */
  prefixMeaning: string;
  /** what was taken off the back, such as `ها`. empty when nothing was. */
  suffix: string;
  /** its English meaning, such as "her" */
  suffixMeaning: string;
  /** what is left, which may be a word or a form of one */
  stem: string;
};

/**
 * the stems a pronoun can hide. a ة turns to ت before a pronoun, a ى to ا, and the five nouns keep a long vowel (`أبوه` for `أب`).
 * the shared normalisation writes ة as ه and ى as ي, so those are the letters put back.
 * @param stem what is left after the pronoun is taken off
 * @returns the stem itself first, then each stem it could stand for
 */
function stemsBehindPronoun(stem: string): string[] {
  const stems: string[] = [stem];
  const last: string = stem.slice(-1);
  const rest: string = stem.slice(0, -1);
  if (last === "ت") {
    stems.push(`${rest}ه`);
  } else if (last === "ا") {
    stems.push(`${rest}ي`);
  } else if (last === "و" && rest.length >= MIN_STEM_LENGTH) {
    stems.push(rest);
  }
  return stems;
}

/**
 * every way to read a query as a stem with particles at the front and a pronoun at the back, other than as it stands.
 * a split is only a guess: the caller checks that the stem is a real word or form.
 * @param key the normalised query
 * @returns the splits, with the ones that take off the fewest letters first
 */
export function cliticSplits(key: string): CliticSplit[] {
  const splits: CliticSplit[] = [];
  for (const front of FRONTS) {
    if (!key.startsWith(front.text)) {
      continue;
    }
    const afterFront: string = key.slice(front.text.length);
    for (const back of PRONOUNS) {
      if (front.text === "" && back.text === "") {
        continue;
      }
      if (!afterFront.endsWith(back.text)) {
        continue;
      }
      const stem: string = afterFront.slice(
        0,
        afterFront.length - back.text.length,
      );
      const bothEnds: boolean = front.text !== "" && back.text !== "";
      if (
        stem.length < (bothEnds ? MIN_STEM_LENGTH_BOTH_ENDS : MIN_STEM_LENGTH)
      ) {
        continue;
      }
      const stems: string[] =
        back.text === "" ? [stem] : stemsBehindPronoun(stem);
      for (const candidate of stems) {
        splits.push({
          prefix: front.text,
          prefixMeaning: front.meaning,
          suffix: back.text,
          suffixMeaning: back.meaning,
          stem: candidate,
        });
      }
    }
  }
  return splits.sort(
    (left, right) =>
      left.prefix.length +
        left.suffix.length -
        (right.prefix.length + right.suffix.length) ||
      left.stem.length - right.stem.length,
  );
}

/**
 * says in English what was attached, for the callout on a word: `with “and” at the start and “her” at the end`.
 * @param split how the query was read
 * @returns the phrase, or an empty string when nothing was taken off
 */
export function describeCliticSplit(split: CliticSplit): string {
  const parts: string[] = [];
  if (split.prefix !== "") {
    parts.push(`“${split.prefixMeaning}” at the start`);
  }
  if (split.suffix !== "") {
    parts.push(`“${split.suffixMeaning}” at the end`);
  }
  return parts.length === 0 ? "" : `with ${parts.join(" and ")}`;
}
