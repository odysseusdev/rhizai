import type { RefObject } from "react";
import { ExternalLink } from "@/components/external-link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import manifest from "../../../data/generated/manifest.json";
import { version as appVersion } from "../../../package.json";

type AboutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

/**
 * the about modal: what rhizai is, its versions, the copyright line and who wrote the dictionary content.
 * @param props the dialog props
 * @param props.open whether it is showing
 * @param props.onOpenChange called when it wants to open or close
 * @param props.finalFocus where focus returns on close
 * @returns the dialog element
 */
export function AboutDialog({
  open,
  onOpenChange,
  finalFocus,
}: AboutDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>About</DialogTitle>
          <DialogDescription>
            rhizai is a root-first Arabic dictionary for learners. Look up a
            word and see the root it comes from and the pattern that shaped it.
          </DialogDescription>
        </DialogHeader>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted-foreground">
          <dt>Version</dt>
          <dd className="text-foreground">{appVersion}</dd>
          <dt>Dictionary data</dt>
          <dd className="text-foreground">{manifest.dataVersion}</dd>
        </dl>
        <p className="text-muted-foreground">
          © 2026{" "}
          <ExternalLink href="https://github.com/odysseusdev">
            odysseusdev
          </ExternalLink>
          . Dictionary content by Wiktionary contributors, CC BY-SA 4.0.
        </p>
      </DialogContent>
    </Dialog>
  );
}
