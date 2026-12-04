import { prefersReducedMotion } from "./use-directed-navigate";

/** how long the pill takes to move into the bottom bar, in milliseconds */
const PILL_MOVE_MS = 320;

/** how long the landing text takes to fade out, in milliseconds */
const LANDING_FADE_MS = 200;

/** how long the round buttons take to fade and scale in, in milliseconds */
const ROUND_BUTTON_MS = 300;

/** where the landing pill was, kept from the first letter until the bottom bar's pill is on screen */
let landingPillRect: DOMRect | undefined;

/**
 * the first letter typed on the landing screen. it remembers where the centred pill is and leaves a copy of the landing
 * text behind that fades out, since the real text goes the moment the results screen shows.
 * this uses the Web Animations API and not view transitions on purpose. a view transition pauses the page while it starts,
 * and keys typed then reached the input but never React's change handler, so letters were lost. these animations
 * run beside the page and never touch input.
 * does nothing under reduced motion, or when there is no landing pill on screen.
 */
export function startFirstSearchMotion(): void {
  if (prefersReducedMotion()) {
    return;
  }
  const pill: HTMLElement | null = document.querySelector("main search");
  if (pill === null) {
    return;
  }
  landingPillRect = pill.getBoundingClientRect();
  // forgotten if the results screen never shows a bar, so a later screen does not animate from a stale spot
  window.setTimeout(() => {
    landingPillRect = undefined;
  }, 2000);

  const text: HTMLElement | null = document.querySelector(
    "[data-landing-text]",
  );
  if (text === null || typeof text.animate !== "function") {
    return;
  }
  const rect: DOMRect = text.getBoundingClientRect();
  const ghost: HTMLElement = text.cloneNode(true) as HTMLElement; // a copy of our own element
  ghost.setAttribute("aria-hidden", "true");
  ghost.removeAttribute("data-landing-text");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    margin: "0",
    pointerEvents: "none",
  });
  document.body.append(ghost);
  ghost
    .animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: LANDING_FADE_MS,
      easing: "ease-out",
      fill: "forwards",
    })
    .addEventListener("finish", () => ghost.remove());
}

/**
 * the bottom bar has just shown after the first search: slide its pill from where the landing pill was and fade and scale
 * the round buttons in. does nothing when the first search did not start it.
 * @param bar the bottom bar element
 */
export function playBarMotion(bar: HTMLElement): void {
  const from: DOMRect | undefined = landingPillRect;
  landingPillRect = undefined;
  const pill: HTMLElement | null = bar.querySelector("search");
  if (
    from === undefined ||
    pill === null ||
    typeof pill.animate !== "function"
  ) {
    return;
  }
  const to: DOMRect = pill.getBoundingClientRect();
  pill.animate(
    [
      {
        transformOrigin: "top left",
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
      },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration: PILL_MOVE_MS, easing: "cubic-bezier(0.2, 0, 0, 1)" },
  );
  for (const button of bar.querySelectorAll<HTMLElement>(
    "[data-round-button]",
  )) {
    button.animate(
      [
        { opacity: 0, transform: "scale(0.6)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: ROUND_BUTTON_MS, easing: "ease-out" },
    );
  }
}
