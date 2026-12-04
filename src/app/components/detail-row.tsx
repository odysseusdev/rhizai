import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type DetailRowProps = Omit<ComponentProps<typeof Collapsible>, "title"> & {
  /** the row's name, which is on the button, such as "Etymology" */
  title: string;
  /** what the row holds, shown only while it is open */
  children: ReactNode;
  /** the heading level the row's name sits at. rows come after the word's h1, so this is 2 unless a view puts them deeper. */
  headingLevel?: 2 | 3;
};

/**
 * one collapsible row on the word view: a name on a button with a chevron, and a panel under it. it starts closed.
 * the button tells assistive technology whether it is open, the whole row is at least 44px tall, and the panel is
 * not in the page at all while closed, so what is in it never loads or reads out until the row is opened.
 * opening and closing take about 200ms and have no motion for people who ask for less of it.
 * @param props the row props
 * @param props.title the row's name
 * @param props.children what the row holds
 * @param props.headingLevel the heading level of the name
 * @returns the row element
 */
export function DetailRow({
  title,
  children,
  headingLevel = 2,
  ...props
}: DetailRowProps): React.JSX.Element {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Collapsible {...props}>
      <Heading>
        <CollapsibleTrigger className="group/row flex min-h-14 w-full items-center justify-between gap-4 px-4 py-2 text-start text-base text-foreground outline-none data-[panel-open]:font-semibold hover:bg-accent focus-visible:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
          {title}
          <ChevronDown
            aria-hidden="true"
            className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[panel-open]/row:rotate-180 motion-reduce:transition-none"
          />
        </CollapsibleTrigger>
      </Heading>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none">
        <div className="px-4 pt-1 pb-4">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}
