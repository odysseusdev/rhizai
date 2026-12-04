/** a run of arabic letters and marks, with single spaces between arabic words so a phrase stays together */
const ARABIC_RUN: RegExp = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]+(?:\s[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]+)*/g;

/** a stretch of text, and whether it is arabic */
export type TextRun = { text: string; isArabic: boolean };

/**
 * cuts text into its arabic runs and the text between them, so the arabic can be shown in the arabic face.
 * nothing is changed or dropped: joining the runs gives back the text.
 * @param text plain text that may hold arabic, such as an etymology
 * @returns the runs in order
 */
export function splitArabicRuns(text: string): TextRun[] {
  const runs: TextRun[] = [];
  let last = 0;
  for (const match of text.matchAll(ARABIC_RUN)) {
    const start: number = match.index ?? 0;
    if (start > last) {
      runs.push({ text: text.slice(last, start), isArabic: false });
    }
    runs.push({ text: match[0], isArabic: true });
    last = start + match[0].length;
  }
  if (last < text.length) {
    runs.push({ text: text.slice(last), isArabic: false });
  }
  return runs;
}
