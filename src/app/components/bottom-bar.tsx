import { useRef, useState } from "react";
import { AboutDialog } from "@/components/about-dialog";
import { AttributionsDialog } from "@/components/attributions-dialog";
import { type MenuDialog, MenuPopover } from "@/components/menu-popover";
import { SearchPill } from "@/components/search-pill";
import { Button } from "@/components/ui/button";

/** the round buttons at each end of the bar */
const ROUND_BUTTON_CLASSES: string = "rounded-full shadow-float";

/**
 * the floating bar over the content: reading-mode button, search pill, menu button.
 * a fade behind it lets content tuck away underneath. the reading-mode button is inert until reading mode lands.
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
        <Button
          variant="outline"
          size="icon-lg"
          disabled
          aria-label="Reading mode"
          className={ROUND_BUTTON_CLASSES}
        >
          {/* the glyph is drawn by css so it is not read as text, and the button's name stays "Reading mode" */}
          <span
            aria-hidden="true"
            lang="ar"
            dir="rtl"
            className="font-arabic text-xl before:content-['حَ']"
          />
        </Button>
        <SearchPill
          floating
          value={searchText}
          onValueChange={setSearchText}
          placeholder="Search Arabic or English"
          className="min-w-0 flex-1 md:flex-none"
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
