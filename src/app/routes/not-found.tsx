import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

/**
 * shown inside the frame for any address the app has no screen for.
 * @returns the not-found content
 */
export function NotFound(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <title>page not found · rhizai</title>
      <h1 className="text-base font-semibold text-foreground">
        page not found
      </h1>
      <p className="text-sm text-muted-foreground">
        there's nothing at this address.
      </p>
      <Link
        to="/"
        className={buttonVariants({
          variant: "link",
          className: "mt-2 text-base",
        })}
      >
        back to the start
      </Link>
    </div>
  );
}
