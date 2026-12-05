import type { ComponentProps, MouseEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useDirectedNavigate } from "@/state/use-directed-navigate";
import type { NavigationDirection } from "../../lib/navigation-direction";

type DirectedLinkProps = ComponentProps<typeof Link> & {
  /** which way the view travels when the link is followed, so it slides like the tabs and swipes do. without it this is a plain link. */
  direction?: NavigationDirection;
};

/**
 * a link that slides the view in the direction of travel when it is followed with a plain click or tap. it stays a real
 * link: a modified click (new tab, new window), a non-primary button or a link with its own target is left to the browser.
 * @param props the link props
 * @param props.direction which way the view travels. left out, the link is a plain one
 * @param props.onClick an extra click handler, run first
 * @returns the link
 */
export function DirectedLink({
  direction,
  onClick,
  to,
  ...props
}: DirectedLinkProps): React.JSX.Element {
  const navigate = useNavigate();
  const directedNavigate = useDirectedNavigate();

  /**
   * follows the link as a directed navigation when the click is a plain one.
   * @param event the click
   */
  function follow(event: MouseEvent<HTMLAnchorElement>): void {
    onClick?.(event);
    const isPlainClick: boolean =
      direction !== undefined &&
      !event.defaultPrevented &&
      event.button === 0 &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey &&
      (props.target === undefined || props.target === "_self");
    if (!isPlainClick) {
      return;
    }
    event.preventDefault();
    directedNavigate(direction, () => navigate(to));
  }

  return <Link to={to} onClick={follow} {...props} />;
}
