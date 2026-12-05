import { useId } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type SegmentedControlProps<Value extends string> = {
  /** the label above the control, which also names the group */
  label: string;
  /** the options in order, each with the text it shows */
  options: readonly { value: Value; label: string }[];
  /** the selected option */
  value: Value;
  /** called with the option the user picked */
  onChange: (value: Value) => void;
};

/**
 * a label above a full-width row of options, one of which is selected. pressing the selected option again keeps it.
 * @param props the control props
 * @param props.label the label
 * @param props.options the options
 * @param props.value the selected option
 * @param props.onChange called when another option is picked
 * @returns the control element
 */
export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>): React.JSX.Element {
  const labelId: string = useId();
  return (
    <div className="flex flex-col gap-2">
      <p id={labelId} className="font-medium">
        {label}
      </p>
      <ToggleGroup
        aria-labelledby={labelId}
        value={[value]}
        onValueChange={(next: string[]) => {
          // pressing the selected option again would empty the group. keep the current choice instead.
          const picked: Value | undefined = options.find(
            (option) => option.value === next[0],
          )?.value;
          if (picked !== undefined) {
            onChange(picked);
          }
        }}
        spacing={1}
        className="w-full rounded-lg bg-muted p-1"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="flex-1 hover:bg-accent aria-pressed:bg-background aria-pressed:shadow-xs"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
