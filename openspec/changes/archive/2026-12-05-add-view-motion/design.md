# Design

see proposal.md for why and what. this is how.

## Context

- every address is its own route element and most of them mount their own `Frame` (`src/app/app.tsx`: `/`, `/search`, `/word/:id`, `/root/:id`, `/pattern/:id`). so switching word to root unmounts one frame and mounts another. that is fine for a view transition, which snapshots the page before and after, but it rules out animating a view in place.
- the narrow view switch is `ViewStrip` (`navigate(...)` per segment). on wide, `WideTabs` navigates to `/word/:id?tab=`, and the left pane keeps the same word.
- the landing pill and the results pill are two different elements (`Landing` is outside the frame, `BottomBar` holds the other). the shared draft (`SearchDraftProvider`) already carries the text across, so a shared-element move can ride on that.
- the router is the declarative `BrowserRouter`, not a data router. react-router's own `viewTransition` prop only works in data and framework modes, and its own docs now mark it deprecated in favour of React's `<ViewTransition>` component (react 19.3 is installed and exports it).
- motion today: a global rule that makes transitions and animations near-instant under `prefers-reduced-motion` (`src/app/styles/index.css`), the 200 ms collapsible rows, and the popover and modal fades from shadcn.
- scroll: narrow screens scroll the window. wide screens scroll each pane (`md:overflow-y-auto` in `frame.tsx`). there is no scroll restoration and no focus move on navigation today.

## Goals / Non-Goals

**Goals**
- slide between views, swipe between views, and slide the landing pill into the bottom bar, using the browser's view transitions.
- never lose a typed letter or delay input because of a transition.
- focus and scroll that make sense on every navigation, for keyboard and screen reader users.
- instant, complete behaviour under reduced motion and in browsers with no view transitions.

**Non-Goals**
- no new package, no animation library.
- no offline mode, copy, shortcuts or recent searches (`add-learner-conveniences`).
- no gesture other than the sideways swipe (no pull to refresh, no swipe to dismiss).

## Decisions

### 1. React's `<ViewTransition>`, not a library and not the router's prop
`<ViewTransition>` is in react 19.3, which is installed, so there is no new dependency. the router's `viewTransition` option is data-router only and deprecated. a hand-rolled `document.startViewTransition` wrapper is the fallback if `<ViewTransition>` does not animate under `BrowserRouter` (the navigation has to run inside `startTransition` for react to hold the update for the snapshot; react-router's `navigate` option `useTransitions` exists for that). first task is a short spike to settle which, before anything else is built on it. **spike result (chromium):** `<ViewTransition>` does animate a `BrowserRouter` navigation, and no `useTransitions` option and no hand-rolled `startViewTransition` wrapper is needed. `BrowserRouter` already runs its location update in `startTransition` (only `useTransitions={false}` turns that off). wrapping `navigate` in our own `startTransition` and calling `addTransitionType("nav-forward")` inside it puts the type on the browser's transition (checked with a spy on `document.startViewTransition`). one catch: a `<ViewTransition>` placed inside `Frame` (around the strip content) never fired, because each route remounts its own `Frame`. one placed around the `Frame` in the route's screen fired (old and new pseudo elements, type present). so decision 2.1 has to wrap at the screen level and keep the wordmark and bottom bar still with their own `view-transition-name`, instead of wrapping only the strip content. with `Document.prototype.startViewTransition` deleted the navigation still changed the address and view instantly.

alternatives: Motion (framer-motion) or react-transition-group would give more control and work in every browser, but they are packages, they would need route-level exit handling the router does not offer, and a view transition is the platform feature for exactly this. a pure css `@keyframes` on mount would do enter but not exit.

### 2. Direction comes from the strip order
a small `navigationDirection(fromView, toView)` (pure, in `src/lib/`) returns forward or back from the order word, root, pattern. the slide uses it through transition types (`addTransitionType`), so the css can pick the slide-in side. on narrow the `<ViewTransition>` wraps the whole `Frame` in the entry screen (the spike showed one inside the frame never fires), and the wordmark and bottom bar get their own `view-transition-name` so they stay still while the content slides. on wide the route does not change between tabs, so the right pane is one `<TabsContent>` inside a `<ViewTransition>` keyed by the active tab (two panels side by side did not fire, the single keyed one does), and the word pane stays still. the root crossfade the browser adds by default is switched off, so a navigation with no direction (results to a word) stays instant. rtl is not a concern here, since the app chrome is ltr and only the content text is rtl.

### 3. The landing to results move is the Web Animations API, not a view transition
the first idea was a shared `view-transition-name` on both pills so the browser morphs one into the other. it was built and tested, and it loses letters: during the browser's capture window the `input` event reaches the field but React never calls `onChange` for it (a trace showed the key in the input and no history update for it), so typing "كتاب" fast ended as "كت" or "كتا". this is exactly the risk the first version of this design flagged, and the same happens for any React-driven view transition that starts while the user is typing.

so the first search uses the Web Animations API, which runs beside the page and never touches input (`src/app/state/first-search-motion.ts`). on the first letter typed on landing it remembers where the centred pill is and leaves a faded copy of the landing text behind (about 200 ms). when the bottom bar mounts, its pill animates from the landing position and size to its own (about 320 ms, a move and scale from the top left), and the two round buttons fade and scale in (about 300 ms). it does nothing under reduced motion, and later letters do not animate. the shadow arriving is not animated: the bar pill simply has it. `SearchDraftProvider` calls the start function when the path is `/` and the text is not empty. a fast-typing e2e test (four strings, five runs each, no delay between keys) passes, and so does a test that typing paced around the 200 ms settle delay loses nothing.

### 4. Swipe is pointer events plus one pure classifier
`touch-action: pan-y` on the entry area leaves vertical scrolling to the browser and hands horizontal movement to us. a hook records the start point and, on release, asks `classifySwipe({ dx, dy, startX, width, ... })` (pure, in `src/lib/`, unit tested) whether it was a swipe and which way. rules: at least 64 px sideways, more than 1.5 times the vertical movement, started more than 24 px from either screen edge (the iOS edge back swipe and Android gesture bars live there), and not started inside an input or something that scrolls sideways. the view changes with the same `navigate` the strip uses, so the slide, the title and the focus all follow. no finger tracking or rubber banding: the view changes on release, which keeps it simple and avoids fighting the browser's own gestures. wide screens do not get the handler.

alternatives: a library such as react-swipeable, which is another package for about 60 lines of code. finger-tracking drag is nicer to look at but needs transform handling per frame and conflicts with native scrolling.

### 5. Focus and scroll in one hook on the entry heading
`useEntryFocus(key)` runs after an entry or view change: scroll the right container to the top (`window` on narrow, the pane on wide) and focus the main heading with `preventScroll`, which needs `tabIndex={-1}` on the heading (not in the tab order). it skips the move on first load of a reload (the browser's own start is right) and when focus is in the search pill (typing). the headings already exist (`EntryHeader`, the not-found message), so this adds a ref and `tabIndex`.

### 6. Scroll restoration is ours, per history entry
`ScrollRestoration` also needs a data router, so a small hook saves the scroll position of the results container on leaving (keyed by `location.key` in memory and `sessionStorage`) and restores it after the rows have rendered, using the same layout effect pass. on a reload there is no key match, so the page starts at the top. if the results are still loading when the user goes back, the restore waits for the rows and does not scroll to a short page. **checked in chromium:** the browser's own restoration put the window back on narrow, but did not restore the wide panes, and it also restores on a reload, which the spec says should start at the top. so the hook sets `history.scrollRestoration = "manual"` and does all of it, keeping positions in memory only (not `sessionStorage`) so a reload finds nothing. it records scroll events caught on the way down (they do not bubble), keyed by `location.key` and the pane's label, and restores only on back and forward, trying each frame for about a second until the page is tall enough, and stopping if the user scrolls.

### 7. Results crossfade and skeleton
the settled-text update that swaps the list runs in `startTransition`, and each new list (keyed on the query) fades in from 40% opacity over 150 ms with a plain css animation. this is softer than a true two-layer crossfade, and deliberate: a `<ViewTransition>` here was built first and lost letters when typing was paced around the 200 ms settle delay, for the same reason as decision 3. the list is never fully transparent, so there is no blank frame. the loading state becomes a `ResultsSkeleton` (shadcn `Skeleton` rows in the same groups and 64 px height as real rows), with the existing "Loading the dictionary…" text kept as a visually hidden `role="status"`, so nothing is lost for screen readers. the error state is unchanged.

### 8. Reduced motion and no support
`::view-transition-*` animations are set to `none` inside `@media (prefers-reduced-motion: reduce)`, next to the existing global rule. where `document.startViewTransition` does not exist, react skips the animation and the update still happens, which is the instant behaviour we want. the swipe stays on either way (it is input, not motion).

## UI copy
no new strings. the loading message is the existing "Loading the dictionary…", now hidden visually behind the skeleton. [to confirm: Jimmy is happy for the sighted loading state to have no words.]

## Risks / Trade-offs

- **view transitions are not the same everywhere.** support in the browsers the app targets needs checking, and Playwright's chromium only proves one. the design relies on a clean instant fallback and on a real-phone check for the rest. [to confirm: Safari and Firefox support level.]
- **a transition could cost a dropped letter or a janky frame on a low-end phone.** mitigated by the shared draft, a fast-typing e2e test, short durations, and no transition on typing at all after the first search.
- **the swipe could fight the phone's gestures.** edge guard, a deliberate threshold, no finger tracking, and a real-phone check on iOS and Android.
- **animation cannot be fully unit tested.** unit tests cover the direction, swipe classification, focus and scroll logic and the reduced-motion path. the look and feel is checked by eye, on a phone, by Jimmy.
- **focus moving on every navigation can surprise sighted keyboard users.** it lands on the heading, which is where the page starts, and never while typing.

## Open questions

- which browsers does Jimmy want the transitions in, and is an instant fallback fine elsewhere?

## Real phone check (Jimmy)

not done yet. the e2e tests cover behaviour in chromium only, so these need a person on real devices. write what was tried and on what under each line.

- [ ] iOS safari: swipe between word, root and pattern. the edge swipe still goes back. nothing fights vertical scrolling.
- [ ] android chrome: the same, with the gesture bar and the three button bar.
- [ ] typing fast on the landing screen through the move into the bottom bar: no letter lost, the caret stays at the end.
- [ ] typing at about one letter every 200 ms on results: no letter lost while the list fades in.
- [ ] a low-end android: the slide between views and the pill move do not stutter badly.
- [ ] the sticky strip in both themes: nothing shows through it, and a swipe or a slide does not leave it ghosting over the bottom bar.
- [ ] firefox and safari: view transitions are missing or limited, so views should change instantly there and still work.
- [ ] tapping a view or swiping again while a slide is still playing: the slide ends and the latest view shows, with nothing stuck half way.
