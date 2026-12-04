/** a sense of a dump entry, cut down to what the pipeline uses */
export type SourceSense = {
  glosses: string[];
  tags: string[];
  /** true when the sense points at another word (plural of, verbal noun of, ...) */
  isFormOf: boolean;
  /** the vocalised words the sense points at, e.g. the verb a verbal noun comes from */
  formOfWords: string[];
};

/** one row of a dump entry's `forms` list */
export type SourceForm = {
  form: string;
  tags: string[];
};

/** a template from the dump, with all args as strings */
export type SourceTemplate = {
  name: string;
  args: Record<string, string>;
};

/** one dump entry, cut down to the fields the pipeline keeps in memory */
export type SourceEntry = {
  /** the wiktionary page title (unvocalised in this dump) */
  word: string;
  partOfSpeech: string;
  senses: SourceSense[];
  forms: SourceForm[];
  /** the etymology as wiktionary words it, left out when the entry has none */
  etymologyText?: string;
  etymologyTemplates: SourceTemplate[];
  headTemplates: SourceTemplate[];
  /** the 1-based line of the dump this came from, used for stable ordering */
  sourceLine: number;
};

/**
 * every english gloss of an entry, in order, with a gloss that appears more than once kept only in its first place.
 * wiktionary repeats a gloss across senses (the "female equivalent of ..." note on بِنْت appears twice), and the app shows
 * each gloss as a line, so a repeat would show twice.
 * @param entry a cut-down dump entry
 * @returns the distinct glosses
 */
export function entryGlosses(entry: SourceEntry): string[] {
  return [...new Set(entry.senses.flatMap((sense) => sense.glosses))];
}

/** raised when a dump line is valid json but not shaped like a dictionary entry */
export class DumpFormatError extends Error {
  /**
   * @param lineNumber the 1-based line that failed
   * @param reason what was wrong with it
   */
  constructor(
    readonly lineNumber: number,
    reason: string,
  ) {
    super(`unexpected dump format at line ${lineNumber}: ${reason}`);
    this.name = "DumpFormatError";
  }
}

/**
 * @param value anything parsed from json
 * @returns the value as a plain object, or null if it is not one
 */
function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    // as: narrowed to a non-null, non-array object just above
    return value as Record<string, unknown>;
  }
  return null;
}

/**
 * @param value anything parsed from json
 * @returns the strings in the value if it is an array, otherwise an empty array
 */
function asStrings(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

/**
 * @param value anything parsed from json
 * @returns the objects in the value if it is an array, otherwise an empty array
 */
function asRecords(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const records: Record<string, unknown>[] = [];
  for (const item of value) {
    const record = asRecord(item);
    if (record !== null) {
      records.push(record);
    }
  }
  return records;
}

/**
 * @param value a template list from the dump
 * @returns the templates that have a name, with args turned into strings
 */
function parseTemplates(value: unknown): SourceTemplate[] {
  const templates: SourceTemplate[] = [];
  for (const record of asRecords(value)) {
    if (typeof record.name !== "string") {
      continue;
    }
    const args: Record<string, string> = {};
    for (const [key, arg] of Object.entries(asRecord(record.args) ?? {})) {
      args[key] = String(arg);
    }
    templates.push({ name: record.name, args });
  }
  return templates;
}

/**
 * checks a parsed dump line looks like a dictionary entry and keeps the fields we use.
 * @param value the parsed json of one dump line
 * @param lineNumber the 1-based line it came from
 * @returns the cut-down entry
 * @throws {DumpFormatError} when the line has no `word` or `pos` string, so a changed dump format fails loudly
 */
export function parseSourceEntry(
  value: unknown,
  lineNumber: number,
): SourceEntry {
  const record = asRecord(value);
  if (record === null) {
    throw new DumpFormatError(lineNumber, "line is not a json object");
  }
  if (typeof record.word !== "string" || typeof record.pos !== "string") {
    throw new DumpFormatError(
      lineNumber,
      "entry has no string `word` or `pos`",
    );
  }

  const senses: SourceSense[] = asRecords(record.senses).map(
    (sense): SourceSense => ({
      glosses: asStrings(sense.glosses),
      tags: asStrings(sense.tags),
      isFormOf: Array.isArray(sense.form_of) && sense.form_of.length > 0,
      formOfWords: asRecords(sense.form_of).flatMap((target) =>
        typeof target.word === "string" ? [target.word] : [],
      ),
    }),
  );
  const forms: SourceForm[] = [];
  for (const form of asRecords(record.forms)) {
    if (typeof form.form === "string") {
      forms.push({ form: form.form, tags: asStrings(form.tags) });
    }
  }

  const etymologyText: string =
    typeof record.etymology_text === "string"
      ? record.etymology_text.trim()
      : "";

  return {
    word: record.word,
    partOfSpeech: record.pos,
    senses,
    forms,
    ...(etymologyText === "" ? {} : { etymologyText }),
    etymologyTemplates: parseTemplates(record.etymology_templates),
    headTemplates: parseTemplates(record.head_templates),
    sourceLine: lineNumber,
  };
}
