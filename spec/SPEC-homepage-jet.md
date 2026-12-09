# Spec Delta: Homepage story — the expert drops in by parachute

Status: implemented (2026-12-09)

## Objective

The homepage drawing tells the whole Partrunner story on its own, in a loop, with no
click needed:

1. A car breaks down.
2. The mechanic asks for a part.
3. A jet brings it, and a field expert parachutes down with it.
4. They fit the part together.
5. The fixed car drives off.

The message: **with this app, a stopped line gets easy.** One request, and the right
part and the right person arrive. It should be playful and memorable. It also shows the expert path, which the current
drawing never does. That supports [SPEC-role-flow.md](SPEC-role-flow.md): who does what,
at a glance.

## Current behavior

See [SPEC-homepage.md](SPEC-homepage.md), Revision 2 ("Stop the line").

- **Nothing moves until the visitor clicks.** One button drives every phase: "Stop the
  machine" → "Skip to the end" → "Stop it again".
- **The story is a runner delivery.** The wheel rolls off and smoke rises. Then a stick
  figure runner sprints the part over and the mechanic fits it.
- **Data:** `features/home/incident.ts` holds the timeline, with roles Mechanic, Parts
  desk and Parts runner. `DOWNTIME_MINUTES` (18) comes from the timeline's last step.
- **Screen readers:** a polite live region announces each step.

## New behavior

### The story (one loop ≈ 16 s, then it repeats)

| # | Scene | ≈ time | What the visitor sees |
|---|---|---|---|
| 1 | **Breakdown** | 0–3 s | The car is stopped on Line 3: wheel off, smoke. The mechanic scratches their head. The badge says *Stopped* and the downtime clock starts. |
| 2 | **Request** | 3–5 s | The mechanic taps a tablet. A speech bubble shows the part. That one tap is all the mechanic does. |
| 3 | **Jet** | 5–8 s | A hand-drawn jet crosses the sky, and a figure drops out of it. |
| 4 | **Parachute** | 8–11 s | The field expert floats down under a parachute holding the part box. They land next to the car and the chute folds. |
| 5 | **Install** | 11–13 s | The expert and the mechanic work at the wheel, with wrench sparks. The smoke clears and the wheel is back on. |
| 6 | **Drive off** | 13–15.5 s | The car drives off to the right with speed lines. "vroom! Off the line again." The badge says *Running again* and the clock stops. |
| 7 | **Reset** | 15.5–16 s | A car rolls in from the left and the loop starts again from scene 1. There is no hard cut. |

### Rules

- **No click is needed, ever:**
  - The loop starts by itself when the drawing scrolls into view.
  - "Stop the machine / Skip to the end / Stop it again" is removed.
- **Pause control (required for WCAG 2.2.2):**
  - There is a small, quiet pause/play icon button in the corner of the drawing. It is
    labelled "Pause animation" / "Play animation".
  - It is not a call to action; the story never waits for it.
  - The animation loops, runs longer than 5 s and sits beside other content, so AA
    requires a way to pause it. The project's boundaries require AA.
- **Pauses on its own** when the drawing is off screen (IntersectionObserver) or the
  tab is hidden. The drawing carries `data-playing`, so tests can wait for it.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, nothing moves. The drawing
  shows the final "Running again" scene, and the five steps are shown as a short
  numbered list beside it.
- **Screen readers:**
  - The drawing is `aria-hidden`.
  - A static, visually hidden summary tells the story once.
  - The per-step live region is removed, because announcing a loop every 16 s is noise.
- **Data:**
  - `incident.ts` becomes the expert story: roles Mechanic, Parts desk, Field expert.
  - Statuses: requested → approved → picking (expert accepts) → in transit (jet) →
    delivered (installed).
  - Timeline minutes are set so the clock's final figure still comes from the data.
  - `runnerAt` / `RunnerPose` are replaced by an expert pose per scene.
- **Copy under the drawing:** "Back up in N minutes. One request, and the part and
  the expert drop right in. No phone calls." N comes from `DOWNTIME_MINUTES`.
- **Unchanged:** the "Built by" card and the hand-drawn style (sketch strokes, handwritten
  caption font, dotted paper).

## Success criteria

1. On page load, with no interaction, the drawing plays all seven scenes and loops at
   least twice. An e2e test steps the page clock and checks that each scene follows the
   one before for two full loops. It checks order, not exact timings, because
   Playwright's fake clock also ticks in real time.
2. The homepage has no "Stop the machine", "Skip to the end" or "Stop it again" control.
3. The pause button stops all motion within one frame, and play resumes from the same
   scene. e2e test: after pause, `document.getAnimations()` inside the drawing reports
   none running.
4. With reduced motion, there are no running animations, the final scene and the step
   list are visible, and the pause button is not rendered.
5. The animation is paused when the drawing is scrolled out of view.
6. Unit tests for `incident.ts`:
   - scene-at-time lookup, including the loop wrap-around
   - `DOWNTIME_MINUTES` equals the last step
   - every role in the timeline is one of Mechanic, Parts desk, Field expert
7. axe reports 0 serious or critical violations on `/` in both themes.
8. Performance:
   - `/` is still static (`○ /` in the build).
   - No new dependencies; CSS keyframes and SVG only.
   - Animations use `transform` and `opacity` only.
   - The homepage Lighthouse performance score doesn't drop.
9. The README demo GIF still shows the app flow. Re-record it only if the homepage
   appears in it.

## Boundaries (deltas only)

- **Always:** keep every drawing original and hand-sketched, in the same stroke style as
  the car. Keep the story's facts in `incident.ts`, not in the component.
- **Ask first:** dropping the pause button.
- **Never:** add an animation library, autoplay sound, or make any content wait for the
  animation (the copy and the "Built by" card render immediately).

## Out of scope (deferred)

- A runner variant of the story (alternating runner and jet loops). It's fun, but it
  doubles the drawing work.
- Showing the parts desk in the drawing at all.
- Sound effects.

## Decisions (resolved questions)

1. **Downtime figure:** the jet is a joke. The story keeps a short downtime (about 20
   min) even though the app quotes about 45 min for an expert delivery.
2. **No parts desk stamp:** the drawing shows only the mechanic and the expert. The point
   is that everything gets easy with the app, not a tour of the roles. The parts desk
   approval still appears as a step in `incident.ts` and in the reduced-motion step
   list, because the timeline stays faithful to the real lifecycle.

## Follow-up: one credit only

The author asked for fewer mentions of their name. It now appears once, in the footer:
"Designed by Sheyda Ahmadi pour · GitHub". The hero line and the "Built by" card under the
story are removed.
