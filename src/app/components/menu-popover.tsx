import { ChevronRight, Menu } from "lucide-react";
import { type RefObject, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/** the modals the menu can open */
/** what each modal opened from the menu takes */
export type MenuDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

export type MenuDialog = "settings" | "about" | "support" | "attributions";

/** the menu's rows, in order */
const MENU_ROWS: readonly { dialog: MenuDialog; label: string }[] = [
  { dialog: "settings", label: "Settings" },
  { dialog: "about", label: "About" },
  { dialog: "support", label: "Support" },
  { dialog: "attributions", label: "Attributions & licence" },
];

type MenuPopoverProps = {
  /** the menu button, so a modal can hand focus back to it once the popover has gone */
  triggerReference: RefObject<HTMLButtonElement | null>;
  /** called when the user picks a row. the popover closes first. */
  onOpenDialog: (dialog: MenuDialog) => void;
};

/**
 * the menu button and its popover: settings, about, support, and attributions and licence.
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
        {MENU_ROWS.map((row) => (
          <Button
            key={row.dialog}
            variant="ghost"
            className="justify-between"
            onClick={() => openDialog(row.dialog)}
          >
            {row.label}
            <ChevronRight aria-hidden="true" />
          </Button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
