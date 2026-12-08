# Spec Delta: Car plant roles, parts runner screen, hand-drawn homepage

Status: implemented

## Objective

Make the product memorable and easier to relate to, while keeping it a manufacturing tool:

- the plant builds cars
- the people are a mechanic, the parts desk, a parts runner and a field expert
- the runner gets a screen of their own

## Current behavior

See [SPEC.md](SPEC.md). The roles are Technician, Dispatcher and Field expert. "Runner" is only a delivery option that the dispatcher picks.

## New behavior

- **Role names (UI only):**
  - Technician → **Mechanic**
  - Dispatcher → **Parts desk**
  - new **Parts runner** role
  - Field expert stays
  - Routes, data and domain rules are unchanged.
- **Parts runner screen (`/runner`):**
  - **Working as** picker, remembered in the browser.
  - **On my way:** parts this runner carries, with **Mark delivered** (`deliver`).
  - **Ready to collect:** runner deliveries the parts desk is picking, with **Collect it** (`dispatch` to this runner).
  - **Recently delivered:** this runner's latest handovers.
  - It uses only existing domain actions, so the parts desk and the runner can't disagree on the rules.
- **Homepage, hand-drawn style:**
  - Sketched boxes, a handwritten accent font (large sizes only, never body text) and dotted paper.
  - Pen doodles draw themselves in.
  - Stop the line now plays a runner delivery: a stick-figure runner sprints the part to the mechanic.
  - The downtime clock shows whole minutes.
- **Content is never hidden waiting for an animation.**

## Success criteria

- Unit tests:
  - runner list rules
  - collect and deliver through the UI
  - the remembered runner choice
  - incident timing, runner poses and the minutes-only clock
- E2E:
  - The parts desk approves and starts picking, the runner collects and delivers, and the mechanic sees "Runner: <name>".
  - The runner screen is axe-clean in both themes.
- Button names include their visible text (WCAG 2.5.3).
- The role bar fits a 390 px wide phone.

## Boundaries

- Do not change domain rules, storage format or routes.
- No new dependencies. The handwriting font is loaded with `next/font`.
