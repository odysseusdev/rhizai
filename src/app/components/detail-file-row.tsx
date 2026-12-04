import type { ReactNode } from "react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { DetailData } from "../../lib/schema";
import type { DetailFileName } from "../data/dictionary-schemas";
import { useDetailFile } from "../data/use-detail-file";
import { DetailRow } from "./detail-row";

type DetailFileRowProps<Name extends DetailFileName> = {
  /** the row's name */
  title: string;
  /** the detail file the row reads. it is fetched the first time the row is opened. */
  fileName: Name;
  /** the word whose entry in the file the row shows */
  lemmaId: number;
  /** what to show for the word's entry */
  children: (entry: DetailData[Name][string]) => ReactNode;
};

/**
 * a detail row that loads its own file when it is first opened. while the file arrives it shows a loading state,
 * and if the file cannot be loaded it says so in plain words with a button to try again, leaving every other row alone.
 * @param props the row props
 * @param props.title the row's name
 * @param props.fileName which detail file to read
 * @param props.lemmaId the word's id, the key into the file
 * @param props.children renders the word's entry once the file is here
 * @returns the row element
 */
export function DetailFileRow<Name extends DetailFileName>({
  title,
  fileName,
  lemmaId,
  children,
}: DetailFileRowProps<Name>): React.JSX.Element {
  // once a row has been opened its file stays wanted, so closing and opening again never refetches
  const [wasOpened, setWasOpened] = useState<boolean>(false);
  const file = useDetailFile(fileName, wasOpened);
  // as: indexing the file by id loses which file it is once TypeScript widens the generic, but every file maps an id to its own entry type
  const entry = (
    file.status === "ready" ? file.data[String(lemmaId)] : undefined
  ) as DetailData[Name][string] | undefined;

  return (
    <DetailRow
      title={title}
      onOpenChange={(open) => {
        if (open) {
          setWasOpened(true);
        }
      }}
    >
      {file.status === "error" ? (
        <div role="alert" className="flex flex-col items-start gap-2">
          <p className="text-base text-foreground">This didn't load.</p>
          <p className="text-sm text-muted-foreground">
            Check your connection and try again.
          </p>
          <Button onClick={file.retry}>Try again</Button>
        </div>
      ) : file.status === "loading" ? (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">Loading…</p>
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-2/3" />
        </div>
      ) : entry === undefined ? null : (
        children(entry)
      )}
    </DetailRow>
  );
}
