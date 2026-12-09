# Spec Delta: Animated, data-rich homepage

Status: implemented · 2026-12-08

## Objective

The homepage is the first thing a reviewer sees. It should show, within a few seconds, what Partrunner does and why it is well built. That means motion that explains the product, plus concrete figures about its features. Requested by the user on 2026-12-08.

## Current Behavior

`app/page.tsx` ([SPEC.md](SPEC.md), X2 and X5) is a static page with a headline, three role cards and a "try it in two tabs" note. It has no motion and no figures.

## New Behavior

1. **Hero with a live product preview.** A looping animation shows one request moving through the real lifecycle. The active role changes from technician to dispatcher to expert, the status badge and progress bar advance, and log lines appear with times. Labels come from `lib/domain/labels.ts`. The hero has primary calls to action: *Request a part* and *Open the board*.
2. **Feature figures that count up** when scrolled into view. They are derived from the real data modules, so they can't drift: parts, categories, lines, stations, roles, order statuses, delivery options and their ETAs, and cross-tab sync under 1 s. One figure is live: the number of open requests in this browser, read through TanStack Query.
3. **Role cards**, each with its own small figure: 4 form steps, 6 statuses on one board, 4 job stages.
4. **Feature grid.** Six product decisions, each with a short data point. Cards reveal on scroll.
5. **Lifecycle strip.** The five order stages, with a highlight travelling along them.
6. The existing "try it in two tabs" card with the simulate switch stays.

## Success Criteria

- Figures come from `PARTS`, `CATEGORIES`, `LINES`, `EXPERTS` and the domain labels, never typed in by hand. A unit test checks them.
- Motion pauses (WCAG 2.2.2). The looping preview has a visible Pause/Play button. With `prefers-reduced-motion: reduce`, nothing animates and the final values show at once.
- Without JavaScript, every piece of content is visible: elements are hidden for the reveal only after JS has marked the page.
- Count-up numbers are announced once, with their final value. The animated digits are `aria-hidden`.
- axe finds no serious or critical violations on `/` in either theme after scrolling the whole page. The existing e2e and unit tests stay green.
- The page is still prerendered static (`○ /` in the build output), and no animation dependency is added.

## Boundaries

Inherited from SPEC.md. Additionally, no animation libraries are allowed (CSS and IntersectionObserver only), and nothing on the page may claim a figure the code doesn't back.

## Revision 2: Stop the line (implemented)

Asked for: more readable and friendly, accessible, and one memorable moment that makes visitors remember the author.

- The auto-playing preview is replaced by **Stop the line**: a hand-drawn red car on Line 3 · Assembly.
  - The visitor presses **Stop the machine**. The car breaks down: the wheel rolls off and smoke rises.
  - A downtime clock runs while the request moves through the three roles (28 demo minutes in about 11 s).
  - When the part is installed, the car hops back to life and the panel ends on the author's credit and credo.
- Nothing moves until the visitor asks for it. One button drives every phase ("Stop the machine" → "Skip to the end" → "Stop it again"), so focus never jumps. A polite live region announces each step and the clock is hidden from screen readers. With reduced motion, the drawing changes state without animating.
- The author is credited in three places: the hero line, the end of the story and the page footer. All three link to GitHub.
- Readability: body text is at least 16 px on the homepage, detail text at least 14 px, and the sticky header is opaque.
- Verified: unit tests for the incident timeline; e2e for the full run and skip, focus staying on the button, the live-region text, reduced motion having no running animations, and axe in both themes before and after the run.

## Revision 3: The expert drops in (implemented)

Replaced by [SPEC-homepage-jet.md](SPEC-homepage-jet.md). The story now plays by itself in
a 16-second loop: the car breaks down, Alex taps one request, a jet flies the part over,
Lena the field expert parachutes in, they fix it together and the car drives off. There is
no button to start it, only a small pause control. With reduced motion it shows the last
frame and the list of steps.
