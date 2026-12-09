# Spec Delta: Make the role flow visible and consistent

Status: implemented (2026-12-09)

## Objective

A first-time visitor can't tell that the four role screens are four people passing one
request along. Each screen works on its own, but together they read as four unrelated
tools.

After this change, anyone opening any role screen can answer three questions without
help:

1. **Who am I** on this screen, and what is my one job?
2. **Where does this request sit** in the whole flow?
3. **Who acts next**, once I'm done?

The users are portfolio reviewers and plant staff seeing Partrunner for the first time.

## Current behavior

See [SPEC.md](SPEC.md) and [SPEC-car-plant.md](SPEC-car-plant.md).

- **The role switcher looks like a view toggle.** `components/shell/role-nav.tsx` is a
  segmented control (Mechanic | Parts desk | Runner | Field expert). Nothing shows order
  or hand-offs.
- **The lifecycle is drawn only on the homepage** (`features/home/lifecycle-strip.tsx`).
- **Identity is shown four ways:**
  - Mechanic: "Signed in as …", small text on the right
  - Runner: "Working as" picker
  - Expert: "Working as" picker plus a skills list
  - Parts desk: no person at all
- **Page headers differ.** The Mechanic screen has sub-tabs and asks a question
  ("Which part do you need?"). The other three have a title and a subtitle.
- **The same request looks different everywhere:**
  - catalog card / My requests (Mechanic)
  - table row (Parts desk)
  - "Ready to collect" row (Runner)
  - "Open jobs" row (Expert)
  - The request ID (`PR-1006`) only appears on the Parts desk.
- **Wording drifts:**
  - `STATUS_LABEL` and `STATUS_SHORT` name the same status differently ("Waiting for
    approval" / "Requested", "Being picked" / "Picking", "On the way" / "In transit").
  - The expert delivery is labelled "Runner + field expert", but the expert collects the
    part themselves.
  - Copy says "crib" in places where the role is called "Parts desk".
  - The catalog badge says "Expert install".

## New behavior

### 1. Role navigation shows the flow

- **Roles become numbered steps with arrows between them:**
  - `1 Mechanic · asks` → `2 Parts desk · approves` → `3 Runner · delivers` *or*
    `3 Field expert · installs`
  - Step 3 is visibly two alternatives, for example two stacked items or "or" between
    them, never a 4th step.
- **Verbs:** visible from `md` up; below that, only the number and the label show.
- **On every width:** step 3 is one "3" badge with "Runner or Field expert" beside it.
- **Narrow screens:** the steps wrap left-aligned, with their arrows, so they read as
  one sequence over two lines. This also covers glove mode.
- **Behavior stays the same:** routes, `aria-current` and keyboard order.

### 2. One role intro on every role screen

A shared `RoleIntro` component sits at the top of `/parts`, `/requests`, `/dispatch`,
`/runner` and `/expert`. It has the same layout on all five:

- **Title:** the role name.
- **Your job:** one sentence.
- **Hands off to:** the next role, linked: Mechanic → Parts desk; Parts desk → Runner or
  Field expert; Runner and Field expert → back to the Mechanic. (An earlier draft said the
  Mechanic "confirms receipt", but the app has no such action.)
- **Working as:** in the same spot on every screen, always labelled "Working as":
  - a picker, where the data has more than one person;
  - the person's name as plain text, where it has one.
- **Mechanic only:** the "Find a part / My requests" tabs sit below the intro. The
  question "Which part do you need?" becomes the catalog's section heading.

### 3. One request summary

- **Shared component:** a `RequestSummary` is used for every request listed on:
  - My requests
  - Runner: on my way, ready to collect, recently delivered
  - Expert: active, open, recently completed
- **It always shows:**
  - request ID
  - part
  - where (line · station)
  - urgency
  - delivery method
  - a compact step indicator (the same steps as the lifecycle strip, current step lit)
  - a **"Next: \<role\> \<verb\>"** line, e.g. "Next: Runner collects it"
- **Parts desk table:** the table stays, since a dense table suits that job. Its status
  column uses the same status words as everywhere else.
- **Who acts next:** a pure function `nextActor(order)` in `lib/domain/flow.ts` works this
  out from `status`, `delivery` and `expertStage`, so the rule lives in one tested place.

### 4. One vocabulary

- **One status label set** used everywhere: Requested, Approved, Picking, In transit,
  Delivered, Cancelled.
  - `STATUS_SHORT` is merged into `STATUS_LABEL`.
- **Delivery is named by the person who brings the part**, not by a method word. That
  leaves fewer terms to learn, and they match the role nav.
  - Table column and badges: "Brought by: Runner" / "Brought by: Field expert". The
    catalog badge becomes "Needs field expert".
  - Request form options: "A runner drops it off" / "A field expert brings and installs
    it".
  - "Next:" lines: "Next: Runner drops it off", "Next: Field expert installs it".
  - This replaces "Runner", "Runner + field expert" and "Expert install".
- **"Crib"** → "parts desk" in all UI copy.
- **Domain values and API are unchanged.** Only `lib/domain/labels.ts` and UI copy
  change.

### 5. One page pattern for the people who move parts

- **Same sections on Runner and Expert, in the same order:**
  - **Needs you now:** this person's active items
  - **Ready for you:** items they can pick up
  - **Done recently**
- **Same empty-state wording:** "Nothing here yet. \<What will make something appear\>."

## Assumptions

1. Only UI and copy change: no domain rules, routes, API or data shape changes. The one
   exception is adding a named Parts desk person to the seed data.
2. **Parts desk person:** one, so they show as plain text, not a picker. Name: "Nadia
   Ortiz". "Sam" was dropped because the mechanic Sam Okafor is already in the data.
3. **Mechanic:** stays a single person (Alex Moreau), shown as plain text.
4. **Homepage:** unchanged, apart from reusing the shared step indicator if that falls out
   naturally.
5. **Existing tests** that select "Working as" keep working, because the label stays the
   same.

## Success criteria

1. On each of `/parts`, `/requests`, `/dispatch`, `/runner` and `/expert`, the intro
   (title, "Your job", "Hands off to", and "Working as") appears in
   the same order and position. A component test renders `RoleIntro` for all four roles.
2. The role nav shows numbers 1–3, arrows, and step 3 as two alternatives. A test checks
   the order and that both step-3 items exist. `aria-current` still marks the active role.
3. Every request shown on My requests, Runner and Expert shows its `PR-` ID and a
   "Next:" line. The Parts desk table shows the ID, as today.
4. `nextActor` unit tests cover every status × delivery × expert-stage combination,
   including delivered and cancelled (no next actor).
5. Every status appears with exactly one label across the app:
   - `STATUS_SHORT` no longer exists.
   - A grep for "Waiting for approval", "Being picked", "On the way" and "crib" in
     `features/`, `components/` and `lib/domain/labels.ts` finds nothing.
6. The golden-path e2e still passes. It now also checks:
   - after the Mechanic submits, My requests lists the request's ID with "Next: Parts
     desk approves it";
   - after the Parts desk approves and assigns it, the same ID appears under "Needs you
     now" on the Expert screen with "Next: Field expert collects the part".
7. axe still reports 0 serious or critical violations on all routes, in both themes, and
   in glove mode.
8. Visual snapshots in `tests/e2e/visual.spec.ts-snapshots/` are regenerated, and the
   diff is reviewed by the user before commit.
9. `pnpm lint`, `pnpm test` and `pnpm build` are clean.
10. **Manual check:** the user hands the deployed app to someone new with one prompt,
    "Follow a broken machine to a fixed one". That person can say which role acts at
    each step without asking.

## Boundaries (deltas only)

- **Always:** pull "who acts next" from `lib/domain/flow.ts`, never re-derive it in a
  component.
- **Ask first:** changing any route, the order state machine or the API; regenerating
  committed visual snapshots.
- **Never:** change `lib/domain/order-machine.ts` rules to make a screen easier to build.

## Out of scope (deferred)

- **Guided "Follow one request" tour** that walks a demo request through each screen.
  It builds on this work, so it should be a separate delta.
- **Toast after a hand-off** ("Sent to Runner"): nice, but the "Next:" line covers the
  need first.
- **Redesigning the Parts desk table** into cards: the table suits that job.
- **Real multi-user identity or sign-in.**

## Decisions (resolved questions)

1. The pending work was committed first, as its own commit (`95e49fc`). The README was
   held back because it still has the `PW_COUNT`, `VISUAL_COUNT` and `LH_TABLE`
   placeholders.
2. Delivery wording names the person who brings the part (see "One vocabulary").
3. Parts desk person: Nadia Ortiz (changed from Sam to avoid two Sams).
4. Mobile layout of step 3: decided in "Role navigation shows the flow".
