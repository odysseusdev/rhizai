/**
 * reads the new choice of a toggle group that holds exactly one value. pressing the picked item again would empty the
 * group, which gives undefined here, so the caller keeps its current choice.
 * @param next the group's values after the press
 * @param options the values the group offers
 * @returns the newly picked value, or undefined when the current choice should stay
 */
export function pickedToggleValue<Value extends string>(
  next: readonly string[],
  options: readonly Value[],
): Value | undefined {
  return options.find((option) => option === next[0]);
}
