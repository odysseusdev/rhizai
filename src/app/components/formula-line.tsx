import { Arabic } from "./arabic";

type FormulaLineProps = {
  rootLetters: string;
  rootGloss: string;
  patternTemplate: string;
  patternMeaning: string;
  /** the word's own meaning, after the equals sign */
  meaning: string;
};

/**
 * the root, plus the pattern, equals the word's meaning: `ك ت ب (writing) + فَاعِل (the doer) = writer`.
 * the root part uses the root colour and the pattern part the pattern colour. callers only render it when both parts are known.
 * @param props the formula props
 * @param props.rootLetters the root's letters
 * @param props.rootGloss the root's core idea
 * @param props.patternTemplate the pattern's template
 * @param props.patternMeaning the pattern's meaning
 * @param props.meaning the word's meaning
 * @returns the formula line
 */
export function FormulaLine({
  rootLetters,
  rootGloss,
  patternTemplate,
  patternMeaning,
  meaning,
}: FormulaLineProps): React.JSX.Element {
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 px-4 text-base text-muted-foreground">
      <span>
        <Arabic size="ui" className="text-root-foreground">
          {rootLetters}
        </Arabic>{" "}
        <span className="text-root-foreground">({rootGloss})</span>
      </span>
      <span aria-hidden="true">+</span>
      <span className="sr-only">plus</span>
      <span>
        <Arabic size="ui" className="text-pattern-foreground">
          {patternTemplate}
        </Arabic>{" "}
        <span className="text-pattern-foreground">({patternMeaning})</span>
      </span>
      <span aria-hidden="true">=</span>
      <span className="sr-only">equals</span>
      <strong className="font-semibold text-foreground">{meaning}</strong>
    </p>
  );
}
