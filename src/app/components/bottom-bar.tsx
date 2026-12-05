import { useLayoutEffect, useRef, useState } from "react";
import { AboutDialog } from "@/components/about-dialog";
import { AttributionsDialog } from "@/components/attributions-dialog";
import { type MenuDialog, MenuPopover } from "@/components/menu-popover";
import { ReadingModeButton } from "@/components/reading-mode-button";
import { SettingsDialog } from "@/components/settings-dialog";
import { SupportDialog } from "@/components/support-dialog";
import { UrlSearchPill } from "@/components/url-search-pill";
import { playBarMotion } from "@/state/first-search-motion";

/**
 * the floating bar over the content: reading-mode button, search pill, menu button.
 * a fade behind it lets content tuck away underneath.
 * @returns the bar element
 */
export function BottomBar(): React.JSX.Element {
  const [openDialog, setOpenDialog] = useState<MenuDialog | null>(null);
  const menuButtonReference = useRef<HTMLButtonElement>(null);
  const barReference = useRef<HTMLDivElement>(null);

  // after the first search, the pill slides in from the landing position and the round buttons fade in
  useLayoutEffect(() => {
    if (barReference.current !== null) {
      playBarMotion(barReference.current);
    }
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-28 bg-linear-to-t from-background to-transparent [view-transition-name:bottom-fade]"
      />
      <div
        ref={barReference}
        className="fixed inset-x-0 bottom-0 z-20 [view-transition-name:bottom-bar] flex items-center justify-between gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:justify-center"
      >
        <ReadingModeButton />
        <UrlSearchPill
          floating
          placeholder="Search Arabic or English"
          className="min-w-0 flex-1 md:w-96 md:flex-none"
        />
        <MenuPopover
          triggerReference={menuButtonReference}
          onOpenDialog={setOpenDialog}
        />
        <SettingsDialog
          open={openDialog === "settings"}
          onOpenChange={(open) => !open && setOpenDialog(null)}
          finalFocus={menuButtonReference}
        />
        <SupportDialog
          open={openDialog === "support"}
          onOpenChange={(open) => !open && setOpenDialog(null)}
          finalFocus={menuButtonReference}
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
