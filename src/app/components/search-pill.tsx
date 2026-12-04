import { cn } from "cn";
import { Search, X } from "lucide-react";
import { type ComponentProps, useLayoutEffect, useRef } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { SEARCH_INPUT_ID } from "@/state/use-search-shortcut";

type SearchPillProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "onChange"
> & {
  value: string;
  onValueChange: (value: string) => void;
  /** floating pills (in the bottom bar) get a shadow, the landing one does not */
  floating?: boolean;
  /** take focus when first shown, with the caret at the end. used when typing on landing moves to the results screen. */
  focusOnMount?: boolean;
};

/**
 * the search pill: icon, input and a clear button that only shows when there is text.
 * built on shadcn's input group. the input follows the direction of whatever is typed, so arabic and english both work.
 * @param props the input props
 * @param props.value the current text
 * @param props.onValueChange called with the new text on every change
 * @param props.floating whether it floats over content and gets a shadow
 * @param props.focusOnMount whether to take focus, caret at the end, when first shown
 * @param props.className extra classes for the search wrapper
 * @returns the pill element
 */
export function SearchPill({
  value,
  onValueChange,
  floating = false,
  focusOnMount = false,
  className,
  ...props
}: SearchPillProps): React.JSX.Element {
  const inputReference = useRef<HTMLInputElement>(null);

  // a layout effect, so focus moves in the same commit that shows this pill. with a normal effect, keys typed in the gap
  // between the old pill leaving and this one taking focus went nowhere and the last letters were lost.
  useLayoutEffect(() => {
    const input: HTMLInputElement | null = inputReference.current;
    if (focusOnMount && input !== null) {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
  }, [focusOnMount]);

  return (
    <search className={className}>
      <InputGroup
        className={cn(
          "h-12 rounded-full border-input bg-card text-card-foreground dark:bg-card",
          floating && "h-14 shadow-float",
        )}
      >
        <InputGroupAddon align="inline-start" className="pl-4">
          <Search aria-hidden="true" className="size-5" />
        </InputGroupAddon>
        <InputGroupInput
          ref={inputReference}
          id={SEARCH_INPUT_ID}
          type="search"
          dir="auto"
          aria-label="Search"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          // text-xl, and md: because the stock input drops to text-sm from md up. typed arabic reaches the 22px floor through the font-field face, which scales naskh up. the english placeholder is text-base.
          // the floating pill shares its row with two buttons, so its placeholder is one size down on narrow screens and ends in an ellipsis rather than being cut off.
          className={cn(
            "h-full min-w-0 font-field text-xl text-ellipsis placeholder-shown:text-base md:text-xl md:placeholder-shown:text-base dark:bg-transparent [&::-webkit-search-cancel-button]:hidden",
            floating && "max-md:placeholder-shown:text-sm",
          )}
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
