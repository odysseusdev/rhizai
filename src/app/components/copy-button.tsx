import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/state/toast-provider";

/** how long the check icon and the "Copied" chip stay */
const COPIED_MILLISECONDS = 2000;

/** the failure chip stays longer, since it asks the person to do something */
const FAILED_MILLISECONDS = 6000;

const COPIED_TEXT = "Copied";
const FAILED_TEXT = "Couldn't copy. Select the word and copy it instead.";

type CopyButtonProps = {
  /** what goes on the clipboard */
  text: string;
  /** the button's accessible name, such as "Copy Arabic: كَتَبَ" */
  label: string;
};

/**
 * an icon button that copies `text` to the clipboard. the icon turns to a check for a moment, and the result is said in the app's
 * toast chip (see `ToastProvider`), which floats and does not move the page. a failed copy (no clipboard, or the browser refuses
 * it) is shown the same way and never thrown.
 * @param props the button props
 * @param props.text what to copy
 * @param props.label the accessible name
 * @returns the button
 */
export function CopyButton({
  text,
  label,
}: CopyButtonProps): React.JSX.Element {
  const { showToast, dismissToast } = useToast();
  const [copied, setCopied] = useState<boolean>(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // a message belongs to the text it was about, so it goes when the text changes or the button does
  // biome-ignore lint/correctness/useExhaustiveDependencies: `text` is the trigger on purpose
  useEffect(() => {
    setCopied(false);
    return () => {
      clearTimeout(timer.current);
      dismissToast();
    };
  }, [text, dismissToast]);

  /** writes the text to the clipboard and reports how it went */
  async function copy(): Promise<void> {
    clearTimeout(timer.current);
    try {
      if (navigator.clipboard === undefined) {
        throw new Error("the clipboard is not available here");
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      showToast(COPIED_TEXT, COPIED_MILLISECONDS);
      timer.current = setTimeout(() => setCopied(false), COPIED_MILLISECONDS);
    } catch {
      // not rethrown: a blocked clipboard is expected in some browsers, and the chip tells the person what to do
      setCopied(false);
      showToast(FAILED_TEXT, FAILED_MILLISECONDS);
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      onClick={() => void copy()}
      className="text-muted-foreground"
    >
      {copied ? (
        <Check aria-hidden="true" className="size-5" />
      ) : (
        <Copy aria-hidden="true" className="size-5" />
      )}
    </Button>
  );
}
