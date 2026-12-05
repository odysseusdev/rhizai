import { Coffee, Heart } from "lucide-react";
import type { RefObject } from "react";
import { ExternalLinkButton } from "@/components/external-link-button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SupportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

/**
 * the support modal: a donation to Wikimedia first, since its editors wrote every definition, then ways to support the app itself.
 * the donate button is the only filled button, so it reads as the main action.
 * @param props the dialog props
 * @param props.open whether it is showing
 * @param props.onOpenChange called when it wants to open or close
 * @param props.finalFocus where focus returns on close
 * @returns the dialog element
 */
export function SupportDialog({
  open,
  onOpenChange,
  finalFocus,
}: SupportDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Support rhizai</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 rounded-xl bg-secondary p-3 text-secondary-foreground">
          <p>
            Every definition here was written by volunteer Wiktionary editors.
            If rhizai helps you, the best thanks is a donation to Wikimedia, the
            non-profit that runs Wiktionary.
          </p>
          <ExternalLinkButton href="https://donate.wikimedia.org/">
            <Heart aria-hidden="true" />
            Donate to Wikimedia
          </ExternalLinkButton>
        </div>
        <p className="text-muted-foreground">Want to support rhizai itself?</p>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2">
          <ExternalLinkButton
            variant="outline"
            href="https://github.com/sponsors/odysseusdev?frequency=one-time"
          >
            <Heart aria-hidden="true" />
            Sponsor <span className="sr-only">on GitHub</span>
          </ExternalLinkButton>
          <ExternalLinkButton
            variant="outline"
            href="https://ko-fi.com/odysseusdev#linkModal"
          >
            <Coffee aria-hidden="true" />
            Ko-fi
          </ExternalLinkButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
