import type { DictionaryData } from "../schema";
import { baseWordOfRoot } from "./base-word-of-root";

/** which entry an address names */
export type EntryTarget =
  | { kind: "word"; lemmaId: number; tab?: "root" | "pattern" }
  | { kind: "root"; rootId: number; lemmaId?: number }
  | { kind: "pattern"; patternId: number; lemmaId?: number };

/** what the screen needs to lay an entry out on narrow and wide screens */
export type ResolvedEntry = {
  /** the entry the address names, which is what a narrow screen shows */
  view: "word" | "root" | "pattern";
  /** the word on the left of a wide screen. a root or pattern with no word picked opens on its base word or first example. */
  leftLemmaId: number | undefined;
  /** the segments of the narrow view strip. only the ones that apply are set. */
  strip: { lemmaId?: number; rootId?: number; patternId?: number };
  /** the wide right-hand tabs, for the left word, and which one is open */
  tabs: {
    rootId?: number;
    patternId?: number;
    active: "root" | "pattern" | undefined;
  };
};

/**
 * works out what to show for an address. a word picked from a root or pattern (the `word` in its address) only counts
 * when it really belongs to it, so a stale link cannot show a word under the wrong root.
 * @param data the loaded dictionary
 * @param target what the address names
 * @returns the layout facts, or undefined when the entry is not in the dictionary
 */
export function resolveEntry(
  data: DictionaryData,
  target: EntryTarget,
): ResolvedEntry | undefined {
  if (target.kind === "word") {
    const lemma = data.lemmas[target.lemmaId];
    if (lemma === undefined) {
      return undefined;
    }
    const active: "root" | "pattern" | undefined = pickTab(
      target.tab,
      lemma.rootId,
      lemma.patternId,
    );
    return {
      view: "word",
      leftLemmaId: target.lemmaId,
      strip: {
        lemmaId: target.lemmaId,
        rootId: lemma.rootId,
        patternId: lemma.patternId,
      },
      tabs: { rootId: lemma.rootId, patternId: lemma.patternId, active },
    };
  }

  if (target.kind === "root") {
    if (data.roots[target.rootId] === undefined) {
      return undefined;
    }
    const picked: number | undefined =
      target.lemmaId !== undefined &&
      data.lemmas[target.lemmaId]?.rootId === target.rootId
        ? target.lemmaId
        : undefined;
    const left: number | undefined =
      picked ?? baseWordOfRoot(data, target.rootId);
    return {
      view: "root",
      leftLemmaId: left,
      strip: {
        lemmaId: picked,
        rootId: target.rootId,
        patternId:
          picked === undefined ? undefined : data.lemmas[picked]?.patternId,
      },
      tabs: {
        rootId: target.rootId,
        patternId:
          left === undefined ? undefined : data.lemmas[left]?.patternId,
        active: "root",
      },
    };
  }

  const pattern = data.patterns[target.patternId];
  if (pattern === undefined) {
    return undefined;
  }
  const picked: number | undefined =
    target.lemmaId !== undefined &&
    data.lemmas[target.lemmaId]?.patternId === target.patternId
      ? target.lemmaId
      : undefined;
  const left: number | undefined = picked ?? pattern.exampleIds[0];
  return {
    view: "pattern",
    leftLemmaId: left,
    strip: {
      lemmaId: picked,
      rootId: picked === undefined ? undefined : data.lemmas[picked]?.rootId,
      patternId: target.patternId,
    },
    tabs: {
      rootId: left === undefined ? undefined : data.lemmas[left]?.rootId,
      patternId: target.patternId,
      active: "pattern",
    },
  };
}

/**
 * picks the right-hand tab to open: the one asked for if it applies, else the root, else the pattern.
 * @param wanted the tab named in the address, if any
 * @param rootId the word's root, if it has one
 * @param patternId the word's pattern, if it has one
 * @returns the tab to open, or undefined when the word has neither
 */
function pickTab(
  wanted: "root" | "pattern" | undefined,
  rootId: number | undefined,
  patternId: number | undefined,
): "root" | "pattern" | undefined {
  if (wanted === "root" && rootId !== undefined) {
    return "root";
  }
  if (wanted === "pattern" && patternId !== undefined) {
    return "pattern";
  }
  if (rootId !== undefined) {
    return "root";
  }
  return patternId !== undefined ? "pattern" : undefined;
}
