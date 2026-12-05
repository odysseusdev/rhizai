import { Code, Tag } from "lucide-react";
import type { RefObject } from "react";
import { DialogSectionHeading } from "@/components/dialog-section-heading";
import { ExternalLink } from "@/components/external-link";
import { ExternalLinkButton } from "@/components/external-link-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import manifest from "../../../data/generated/manifest.json";
import { version as appVersion } from "../../../package.json";

type AboutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** where focus goes when the modal closes. the menu popover is gone by then, so it is the menu button. */
  finalFocus: RefObject<HTMLElement | null>;
};

/**
 * the about modal: what rhizai is, its versions, links to the code and releases, the copyright line and who wrote the dictionary content.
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
        <Separator />
        <DialogSectionHeading>Source</DialogSectionHeading>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-muted-foreground">
          <dt>App version</dt>
          <dd className="text-right text-foreground tabular-nums">
            v{appVersion}
          </dd>
          <dt>Dictionary data</dt>
          <dd className="text-right text-foreground tabular-nums">
            {manifest.dataVersion}
          </dd>
        </dl>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2">
          <ExternalLinkButton
            variant="outline"
            href="https://github.com/odysseusdev/rhizai"
          >
            <Code aria-hidden="true" />
            Source code
          </ExternalLinkButton>
          <ExternalLinkButton
            variant="outline"
            href="https://github.com/odysseusdev/rhizai/releases"
          >
            <Tag aria-hidden="true" />
            Releases
          </ExternalLinkButton>
        </div>
        <p className="text-muted-foreground">
          © {__BUILD_YEAR__}{" "}
          <ExternalLink href="https://github.com/odysseusdev">
            odysseusdev
          </ExternalLink>
          . Dictionary content by Wiktionary contributors, CC BY-SA 4.0.
        </p>
      </DialogContent>
    </Dialog>
  );
}
