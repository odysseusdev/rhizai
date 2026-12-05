import { Arabic } from "./arabic";
import { Transliteration } from "./transliteration";

/**
 * a small card showing a sample word the way the page will show it, so each reading setting is judged on real text.
 * it uses the same components as the rest of the app, so every reading setting applies with no extra code.
 * @returns the preview element
 */
export function ReadingPreview(): React.JSX.Element {
  return (
    <section
      aria-label="Preview"
      className="flex flex-col items-center gap-1 rounded-xl border border-border bg-background px-4 py-3 text-center"
    >
      <p
        aria-hidden="true"
        className="text-xs font-medium tracking-wider text-muted-foreground uppercase"
      >
        Preview
      </p>
      <Arabic size="hero">الْعَرَبِيّ</Arabic>
      <Transliteration>al-ʿarabī</Transliteration>
      <p className="text-muted-foreground">Arabic, Arab</p>
    </section>
  );
}
