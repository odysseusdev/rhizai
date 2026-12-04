import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { checkSchemaVersion } from "../../lib/check-schema-version";
import { type Manifest, SCHEMA_VERSION } from "../../lib/schema";

type DataVersionGateProps = {
  /** the dataset manifest */
  manifest: Pick<Manifest, "schemaVersion">;
  /** the app, shown only when the data is one this version understands */
  children: ReactNode;
};

/**
 * shows the app when the dictionary data matches this version of the app, and a full-screen
 * message otherwise. no frame, no raw error.
 * @param props the gate props
 * @param props.manifest the dataset manifest
 * @param props.children the app
 * @returns the app or the mismatch screen
 */
export function DataVersionGate({
  manifest,
  children,
}: DataVersionGateProps): React.JSX.Element {
  if (checkSchemaVersion(manifest, SCHEMA_VERSION).ok) {
    return <>{children}</>;
  }
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center">
      <title>Dictionary data problem · rhizai</title>
      <h1 className="text-2xl font-semibold text-foreground">
        This version of rhizai can't read the dictionary data
      </h1>
      <p className="max-w-prose text-base text-muted-foreground">
        The data was built for a different version of the app. Reload the page,
        and if that doesn't help, update the app.
      </p>
      <Button onClick={() => window.location.reload()} className="mt-2">
        Reload
      </Button>
    </main>
  );
}
