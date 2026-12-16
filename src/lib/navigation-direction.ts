/** the views of an entry, in strip order */
export type EntryView = "word" | "root" | "pattern";

/** the views a word can show beside it on a wide screen, as tabs */
export type WideTab = Exclude<EntryView, "word">;

/** which way a view change travels: forward is later in the strip, back is earlier */
export type NavigationDirection = "forward" | "back";

/** the strip order the slide follows */
const VIEW_ORDER: readonly EntryView[] = ["word", "root", "pattern"];

/**
 * works out which way a change of view travels, from the strip order (word, root, pattern).
 * @param fromView the view being left, or undefined when there was none (a first load or a results screen)
 * @param toView the view being opened
 * @returns forward or back, or undefined when there is nothing to slide (same view, or no view to come from)
 */
export function navigationDirection(
  fromView: EntryView | undefined,
  toView: EntryView,
): NavigationDirection | undefined {
  if (fromView === undefined || fromView === toView) {
    return undefined;
  }
  return VIEW_ORDER.indexOf(toView) > VIEW_ORDER.indexOf(fromView)
    ? "forward"
    : "back";
}

/**
 * finds the view a swipe would open: the next or previous one that applies, skipping segments the entry does not have.
 * @param current the view showing
 * @param direction forward for a later view, back for an earlier one
 * @param available the views that apply to this entry
 * @returns the view to open, or undefined when there is none in that direction
 */
export function adjacentView(
  current: EntryView,
  direction: NavigationDirection,
  available: readonly EntryView[],
): EntryView | undefined {
  const step: number = direction === "forward" ? 1 : -1;
  for (
    let index: number = VIEW_ORDER.indexOf(current) + step;
    index >= 0 && index < VIEW_ORDER.length;
    index += step
  ) {
    const candidate: EntryView | undefined = VIEW_ORDER[index];
    if (candidate !== undefined && available.includes(candidate)) {
      return candidate;
    }
  }
  return undefined;
}
