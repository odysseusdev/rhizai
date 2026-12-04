import { type ReactElement, ViewTransition } from "react";

/** which css class each direction picks when a view arrives */
const ENTER = {
  "nav-forward": "slide-in-forward",
  "nav-back": "slide-in-back",
  default: "none",
} as const;

/** which css class each direction picks when a view leaves */
const EXIT = {
  "nav-forward": "slide-out-forward",
  "nav-back": "slide-out-back",
  default: "none",
} as const;

type SlideTransitionProps = {
  /** the content that slides in when it mounts and out when it unmounts */
  children: ReactElement;
};

/**
 * slides its child in and out in the direction of travel (the direction comes from the transition type, see use-directed-navigate).
 * with no direction, or where the browser cannot animate view changes, the child just appears.
 * @param props the transition props
 * @param props.children the content to slide
 * @returns the child inside a view transition
 */
export function SlideTransition({
  children,
}: SlideTransitionProps): React.JSX.Element {
  return (
    <ViewTransition default="none" enter={ENTER} exit={EXIT}>
      {children}
    </ViewTransition>
  );
}
