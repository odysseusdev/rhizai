import { useState } from "react";
import { readStoredValue, writeStoredValue } from "./safe-storage";

/** a choice kept on the device: where it is stored, its options in order, how each is named, and the one used when nothing valid is stored */
export type StoredSetting<Value extends string> = {
  /** local storage key */
  key: string;
  /** the options in the order the settings show them */
  options: readonly Value[];
  /** how each option is named in settings */
  labels: Record<Value, string>;
  /** the option used when nothing valid is stored */
  defaultValue: Value;
};

/**
 * narrows stored text to one of a setting's options.
 * @param setting the setting
 * @param value text from storage, or null
 * @returns the option, or the default when the text is missing or not an option
 */
export function parseStoredSetting<Value extends string>(
  setting: StoredSetting<Value>,
  value: string | null,
): Value {
  return (
    setting.options.find((option) => option === value) ?? setting.defaultValue
  );
}

/**
 * pairs each of a setting's options with its label, in order, as a control lists them.
 * @param setting the setting
 * @returns the options with their labels
 */
export function settingOptions<Value extends string>(
  setting: StoredSetting<Value>,
): { value: Value; label: string }[] {
  return setting.options.map((value) => ({
    value,
    label: setting.labels[value],
  }));
}

/**
 * holds a setting's value, read from the device on first render and written back whenever it changes.
 * @param setting the setting
 * @returns the current value and a function that changes and remembers it
 */
export function useStoredSetting<Value extends string>(
  setting: StoredSetting<Value>,
): [Value, (nextValue: Value) => void] {
  const [value, setValue] = useState<Value>(() =>
    parseStoredSetting(setting, readStoredValue(setting.key)),
  );

  /**
   * changes the value and remembers it.
   * @param nextValue the value to use
   */
  function changeValue(nextValue: Value): void {
    setValue(nextValue);
    writeStoredValue(setting.key, nextValue);
  }

  return [value, changeValue];
}
