import { useRef, useState } from "react";
import { AboutDialog } from "@/components/about-dialog";
import { AttributionsDialog } from "@/components/attributions-dialog";
import { type MenuDialog, MenuPopover } from "@/components/menu-popover";
import { ReadingModeButton } from "@/components/reading-mode-button";
import { SearchPill } from "@/components/search-pill";

/**
 * the floating bar over the content: reading-mode button, search pill, menu button.
 * a fade behind it lets content tuck away underneath.
 * @returns the bar element
 */
export function BottomBar(): React.JSX.Element {
  const [searchText, setSearchText] = useState<string>("");
  const [openDialog, setOpenDialog] = useState<MenuDialog | null>(null);
  const menuButtonReference = useRef<HTMLButtonElement>(null);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-linear-to-t from-background to-transparent"
      />
      <div className="fixed inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:justify-center">
        <ReadingModeButton />
        <SearchPill
          floating
          value={searchText}
          onValueChange={setSearchText}
          placeholder="Search Arabic or English"
          className="min-w-0 flex-1 md:w-96 md:flex-none"
        />
        <MenuPopover
          triggerReference={menuButtonReference}
          onOpenDialog={setOpenDialog}
        />
        <AboutDialog
          open={openDialog === "about"}
          onOpenChange={(open) => !open && setOpenDialog(null)}
          finalFocus={menuButtonReference}
        />
        <AttributionsDialog
          open={openDialog === "attributions"}
          onOpenChange={(open) => !open && setOpenDialog(null)}
          finalFocus={menuButtonReference}
        />
      </div>
    </>
  );
}
