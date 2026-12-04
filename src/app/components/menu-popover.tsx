import { ChevronRight, Menu } from "lucide-react";
import { type RefObject, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { parseThemeMode, THEME_LABELS, THEME_MODES } from "@/state/theme";
import { useTheme } from "@/state/theme-provider";

/** the modals the menu can open */
export type MenuDialog = "about" | "attributions";

type MenuPopoverProps = {
  /** the menu button, so a modal can hand focus back to it once the popover has gone */
  triggerReference: RefObject<HTMLButtonElement | null>;
  /** called when the user picks about or attributions. the popover closes first. */
  onOpenDialog: (dialog: MenuDialog) => void;
};

/**
 * the menu button and its popover: theme control, a divider, about, and attributions and licence.
 * the popover opens above the button, takes focus when it opens and gives it back when it closes.
 * @param props the menu props
 * @param props.triggerReference ref for the menu button
 * @param props.onOpenDialog called when an item that opens a modal is picked
 * @returns the menu element
 */
export function MenuPopover({
  triggerReference,
  onOpenDialog,
}: MenuPopoverProps): React.JSX.Element {
  const [open, setOpen] = useState<boolean>(false);
  const { mode, setMode } = useTheme();
  const themeLabelId: string = useId();

  /**
   * closes the popover and asks for a modal.
   * @param dialog which modal to open
   */
  function openDialog(dialog: MenuDialog): void {
    setOpen(false);
    onOpenDialog(dialog);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            ref={triggerReference}
            variant="outline"
            size="icon-lg"
            aria-label="Menu"
            data-round-button=""
            className="size-14 rounded-full shadow-float"
          />
        }
      >
        <Menu aria-hidden="true" className="size-5" />
      </PopoverTrigger>
      <PopoverContent
        aria-label="Menu"
        side="top"
        align="end"
        sideOffset={12}
        className="w-64 gap-2 rounded-3xl"
      >
        <p id={themeLabelId} className="px-1 font-medium">
          Theme
        </p>
        <ToggleGroup
          aria-labelledby={themeLabelId}
          value={[mode]}
          onValueChange={(next: string[]) => {
            // pressing the selected option again would empty the group. keep the current theme instead.
            const choice: string | undefined = next[0];
            if (choice !== undefined) {
              setMode(parseThemeMode(choice));
            }
          }}
          spacing={1}
          className="w-full rounded-lg bg-muted p-1"
        >
          {THEME_MODES.map((themeMode) => (
            <ToggleGroupItem
              key={themeMode}
              value={themeMode}
              className="flex-1 hover:bg-accent aria-pressed:bg-background aria-pressed:shadow-xs"
            >
              {THEME_LABELS[themeMode]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Separator />
        <Button
          variant="ghost"
          className="justify-between"
          onClick={() => openDialog("about")}
        >
          About
          <ChevronRight aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          className="justify-between"
          onClick={() => openDialog("attributions")}
        >
          Attributions &amp; licence
          <ChevronRight aria-hidden="true" />
        </Button>
      </PopoverContent>
    </Popover>
  );
}
