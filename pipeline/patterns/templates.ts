import { type Letter, toLetters } from "./letters";

/** one position of a template: a root letter, or a fixed letter that belongs to the pattern */
export type Slot =
  | { kind: "radical"; position: 1 | 2 | 3; doubled: boolean }
  | { kind: "fixed"; character: string };

/** a noun pattern as its letter positions, so the matcher can lift a root out of a word */
export type PatternTemplate = {
  /** the template as written, with ف ع ل for the root letters, e.g. `فاعل` */
  id: string;
  slots: Slot[];
};

/**
 * the noun and adjective patterns the matcher knows.
 * ف ع ل stand for the three root letters and a shadda doubles one. any other letter is part of the pattern.
 * a pattern is only used to infer roots once it clears its own accuracy gate, so a weak template here is harmless.
 */
export const TEMPLATE_TEXTS: readonly string[] = [
  "فعل",
  "فاعل",
  "فعال",
  "فعول",
  "فعيل",
  "فعلة",
  "فعالة",
  "فعلان",
  "فعلاء",
  "فعائل",
  "أفعل",
  "أفعال",
  "فعّال",
  "فعّالة",
  "مفعل",
  "مفعلة",
  "مفعول",
  "مفعال",
  "مفعّل",
  "مفاعل",
  "مفاعيل",
  "مفاعلة",
  "متفعّل",
  "متفاعل",
  "منفعل",
  "مفتعل",
  "مستفعل",
  "تفعيل",
  "تفاعل",
  "تفعّل",
  "انفعال",
  "افتعال",
  "استفعال",
];

const RADICAL_LETTERS: ReadonlyMap<string, 1 | 2 | 3> = new Map([
  ["ف", 1],
  ["ع", 2],
  ["ل", 3],
]);

/**
 * reads a template written with ف ع ل into its slots.
 * @param text the template, e.g. `مفعّل`
 * @returns the template
 * @throws {Error} when a root letter is missing or repeated, since that is a typo in the table
 */
export function parseTemplate(text: string): PatternTemplate {
  const letters: Letter[] = toLetters(text);
  const slots: Slot[] = letters.map((letter): Slot => {
    const position: 1 | 2 | 3 | undefined = RADICAL_LETTERS.get(
      letter.character,
    );
    if (position !== undefined) {
      return { kind: "radical", position, doubled: letter.doubled };
    }
    if (letter.doubled) {
      throw new Error(`template ${text} doubles a fixed letter`);
    }
    // hamza on alef in a template is just the alef slot, which the matcher spells either way
    return {
      kind: "fixed",
      character: /[أإآٱ]/.test(letter.character) ? "ا" : letter.character,
    };
  });
  const order: number[] = slots.flatMap((slot) =>
    slot.kind === "radical" ? [slot.position] : [],
  );
  if (order.join("") !== "123") {
    throw new Error(`template ${text} must hold ف ع ل once each, in order`);
  }
  return { id: text, slots };
}

/** every template, parsed once */
export const TEMPLATES: readonly PatternTemplate[] =
  TEMPLATE_TEXTS.map(parseTemplate);
