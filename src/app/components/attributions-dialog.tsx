import type { RefObject } from "react";
import { ExternalLink } from "@/components/external-link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type AttributionsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

/**
 * the attributions and licence modal: who wrote the dictionary content, under what licence,
 * how it was extracted, and what was written for the app.
 * @param props the dialog props
 * @param props.open whether it is showing
 * @param props.onOpenChange called when it wants to open or close
 * @param props.finalFocus where focus returns on close
 * @returns the dialog element
 */
export function AttributionsDialog({
  open,
  onOpenChange,
  finalFocus,
}: AttributionsDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Attributions &amp; licence</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 text-base">
          <p>
            Dictionary content comes from the English{" "}
            <ExternalLink href="https://en.wiktionary.org">
              Wiktionary
            </ExternalLink>
            , written by its contributors and used under the{" "}
            <ExternalLink href="https://creativecommons.org/licenses/by-sa/4.0/">
              Creative Commons Attribution-ShareAlike 4.0
            </ExternalLink>{" "}
            licence.
          </p>
          <p>
            Entries were extracted using{" "}
            <ExternalLink href="https://github.com/tatuylonen/wiktextract">
              Wiktextract
            </ExternalLink>{" "}
            via{" "}
            <ExternalLink href="https://kaikki.org">kaikki.org</ExternalLink>.
            Each entry links back to its Wiktionary page.
          </p>
          <p>Pattern meanings and root summaries are written for this app.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
