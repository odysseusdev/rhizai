import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type CopyStatus = "idle" | "copied" | "failed";

/** how long each message stays. the failure is longer because it asks the person to do something. */
const STATUS_MILLISECONDS: Record<Exclude<CopyStatus, "idle">, number> = {
  copied: 2000,
  failed: 6000,
};

/** what the status line says for each state */
const STATUS_TEXT: Record<CopyStatus, string> = {
  idle: "",
  copied: "Copied",
  failed: "Couldn't copy. Select the word and copy it instead.",
};

type CopyButtonProps = {
  /** what goes on the clipboard */
  text: string;
  /** the button's accessible name, such as "Copy Arabic: كَتَبَ" */
  label: string;
};

/**
 * an icon button that copies `text` to the clipboard and says what happened. the message sits in a polite live region (`aria-live`) that
 * is always in the page, so a screen reader announces it reliably. it is a fragment: the button, then a status line that takes
 * its own row (`basis-full`) when the parent is a wrapping flex row, and takes no room while empty.
 * a failed copy (no clipboard, or the browser refuses it) is shown as a message and never thrown.
 * @param props the button props
 * @param props.text what to copy
 * @param props.label the accessible name
 * @returns the button and its status line
 */
export function CopyButton({
  text,
  label,
}: CopyButtonProps): React.JSX.Element {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // a message belongs to the text it was about, so it goes when the text changes, and the timer goes with the component
  // biome-ignore lint/correctness/useExhaustiveDependencies: `text` is the trigger on purpose
  useEffect(() => {
    setStatus("idle");
    return () => clearTimeout(timer.current);
  }, [text]);

  /**
   * shows a message and schedules its removal, restarting the clock if one is showing.
   * @param next copied or failed
   */
  function show(next: Exclude<CopyStatus, "idle">): void {
    clearTimeout(timer.current);
    setStatus(next);
    timer.current = setTimeout(
      () => setStatus("idle"),
      STATUS_MILLISECONDS[next],
    );
  }

  /** writes the text to the clipboard and reports how it went */
  async function copy(): Promise<void> {
    try {
      if (navigator.clipboard === undefined) {
        throw new Error("the clipboard is not available here");
      }
      await navigator.clipboard.writeText(text);
      show("copied");
    } catch {
      // not rethrown: a blocked clipboard is expected in some browsers, and the message below tells the person what to do
      show("failed");
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={() => void copy()}
        className="text-muted-foreground"
      >
        {status === "copied" ? (
          <Check aria-hidden="true" className="size-5" />
        ) : (
          <Copy aria-hidden="true" className="size-5" />
        )}
      </Button>
      {/* aria-live and not role="status": on wide screens two headings are on the page, and the page already has status regions that are looked up by role */}
      <span
        aria-live="polite"
        className="basis-full text-center text-sm text-muted-foreground"
      >
        {STATUS_TEXT[status]}
      </span>
    </>
  );
}
