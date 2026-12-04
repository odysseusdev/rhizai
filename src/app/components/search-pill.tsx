import { cn } from "cn";
import { Search, X } from "lucide-react";
import { type ComponentProps, useRef } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

type SearchPillProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "onChange"
> & {
  value: string;
  onValueChange: (value: string) => void;
  /** floating pills (in the bottom bar) get a shadow, the landing one does not */
  floating?: boolean;
};

/**
 * the search pill: icon, input and a clear button that only shows when there is text.
 * built on shadcn's input group. the input follows the direction of whatever is typed, so arabic and english both work.
 * @param props the input props
 * @param props.value the current text
 * @param props.onValueChange called with the new text on every change
 * @param props.floating whether it floats over content and gets a shadow
 * @param props.className extra classes for the search wrapper
 * @returns the pill element
 */
export function SearchPill({
  value,
  onValueChange,
  floating = false,
  className,
  ...props
}: SearchPillProps): React.JSX.Element {
  const inputReference = useRef<HTMLInputElement>(null);

  return (
    <search className={className}>
      <InputGroup
        className={cn(
          "h-12 rounded-full border-input bg-card text-card-foreground dark:bg-card",
          floating && "h-14 shadow-float",
        )}
      >
        <InputGroupAddon align="inline-start" className="ps-4">
          <Search aria-hidden="true" className="size-5" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputReference}
          type="search"
          dir="auto"
          aria-label="Search"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          // typed text stays at text-2xl (the arabic floor, and md: because the stock input drops to text-sm from md up). the english placeholder is only text-base, so the empty pill is not oversized.
          className="field-sizing-content h-full min-w-40 font-field text-2xl placeholder-shown:text-base md:text-2xl md:placeholder-shown:text-base dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
          {...props}
        />
        {value !== "" && (
          <InputGroupAddon align="inline-end" className="pe-1">
            <InputGroupButton
              aria-label="Clear search"
              size="icon-sm"
              className="size-11 rounded-full"
              onClick={() => {
                onValueChange("");
                inputReference.current?.focus();
              }}
            >
              <X aria-hidden="true" className="size-5" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </search>
  );
}
