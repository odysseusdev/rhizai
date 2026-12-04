import { useState } from "react";
import { SearchPill } from "@/components/search-pill";
import { Wordmark } from "@/components/wordmark";

/**
 * the first screen: name, tagline, one line about the app and the search pill, centred as one group.
 * it has no reading-mode or menu button, and the pill has no shadow because it isn't floating here.
 * @returns the landing screen
 */
export function Landing(): React.JSX.Element {
  const [searchText, setSearchText] = useState<string>("");

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <title>rhizai</title>
      <div className="flex flex-col items-center gap-4 text-center">
        <h1>
          <Wordmark size="landing" />
        </h1>
        <p className="text-base text-foreground">
          A root-first Arabic dictionary
        </p>
        <p className="max-w-prose text-sm text-muted-foreground">
          Look up any word to see the root it grows from and the pattern that
          shaped it.
        </p>
        <SearchPill
          value={searchText}
          onValueChange={setSearchText}
          placeholder="Search Arabic or English"
          className="mt-2 max-w-full"
        />
      </div>
    </main>
  );
}
