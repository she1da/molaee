# Tasks: Role flow + homepage jet story

See [plan-role-flow-and-jet.md](plan-role-flow-and-jet.md).

## Track A: role flow ([spec](../spec/SPEC-role-flow.md))

- [x] **A1. Flow model and `nextActor`**
  - Acceptance:
    - `FLOW_STEPS` lists the steps and `stepIndex(order)` finds an order's step.
    - `nextActor(order)` returns `{ role, verb }` or `null`.
    - Covers every status × delivery × expert stage; delivered and cancelled return
      `null`.
  - Verify: `pnpm test lib/domain`
  - Files: `lib/domain/flow.ts`, `lib/domain/flow.test.ts`

- [x] **A2. One status vocabulary**
  - Acceptance:
    - `STATUS_SHORT` no longer exists.
    - `STATUS_LABEL` = Requested, Approved, Picking, In transit, Delivered, Cancelled.
    - Every importer is updated.
  - Verify: `pnpm lint && pnpm test`; grep shows no "Waiting for approval", "Being
    picked" or "On the way".
  - Files: `lib/domain/labels.ts`, `components/ui/status-badge.tsx`,
    `features/dispatch/order-table.ts`, `features/dispatch/dispatch-board.tsx`,
    `features/dispatch/order-panel.tsx`

- [x] **A3. Delivery wording and "crib"**
  - Acceptance:
    - "Brought by: Runner / Field expert".
    - The catalog badge reads "Needs field expert".
    - Form options read "A runner drops it off" / "A field expert brings and installs
      it".
    - No "crib", "Expert install" or "Runner + field expert" remains.
  - Verify: `pnpm test`; grep is clean.
  - Files: `lib/domain/labels.ts`, `features/requests/request-form.tsx`,
    `features/catalog/part-catalog.tsx`, `components/ui/primitives.stories.tsx`,
    `features/requests/request-detail.tsx`

- [x] **A4. Parts desk person**
  - Acceptance: the seed data has a parts desk person (Nadia Ortiz). Mechanic and parts
    desk people are exported the same way as `RUNNERS` / `EXPERTS`.
  - Verify: `pnpm test`
  - Files: `lib/catalog/data.ts`

- [x] **A5. `RoleIntro` component**
  - Acceptance:
    - Title, "Your job", "Hands off to" (a link) or the Mechanic line, and "Working as"
      always come in the same order.
    - "Working as" is a picker when there are several people and plain text when there
      is one.
    - Copy for all four roles lives in one map.
  - Verify: a component test renders all four roles and checks order and link targets;
    the Storybook story builds.
  - Files: `components/shell/role-intro.tsx`, `components/shell/role-intro.test.tsx`,
    `components/shell/role-intro.stories.tsx`

- [x] **A6. Role nav as a numbered flow**
  - Acceptance:
    - The nav reads 1 Mechanic → 2 Parts desk → 3 Runner *or* Field expert.
    - Verbs show from `md` up. Below `sm` the arrows are hidden and step 3 shares one
      badge.
    - The glove-mode 2×2 grid stays.
    - `aria-current` still works.
  - Verify: `components/shell/shell.test.tsx` checks order and both step-3 items.
  - Files: `components/shell/role-nav.tsx`, `components/shell/shell.test.tsx`

- [x] **A7. `StepIndicator` and `RequestSummary`**
  - Acceptance:
    - `StepIndicator` shares `FLOW_STEPS` with `LifecycleStrip`.
    - `RequestSummary` shows the ID, part, where, urgency, "Brought by", the step
      indicator and "Next: …", with an action slot.
  - Verify: component tests and a story, including the cancelled and delivered states.
  - Files: `components/ui/step-indicator.tsx`, `features/requests/request-summary.tsx`,
    `features/requests/request-summary.test.tsx`, `features/home/lifecycle-strip.tsx`

- [x] **A8. Put `RoleIntro` on all five routes**
  - Acceptance:
    - `/parts`, `/requests`, `/dispatch`, `/runner` and `/expert` open with `RoleIntro`.
    - The Mechanic tabs sit below it, and "Which part do you need?" becomes a section
      heading.
    - The pickers move out of `RunnerRuns` and `ExpertJobs` into the intro.
  - Verify: `pnpm test && pnpm build`; manual pass on all five routes.
  - Files: `app/(technician)/parts/page.tsx`, `app/(technician)/requests/page.tsx`,
    `app/dispatch/page.tsx`, `app/runner/page.tsx`, `app/expert/page.tsx` (plus
    `features/requests/technician-tabs.tsx`)

- [x] **A9. Runner, Expert and My requests use `RequestSummary` and the shared
  sections**
  - Acceptance:
    - Runner and Expert show the sections Needs you now / Ready for you / Done recently.
    - Empty states read "Nothing here yet. …".
    - My requests rows show the ID and "Next:".
  - Verify: `runner-runs.test.tsx`, `expert-jobs.test.tsx` and `my-requests.test.tsx`
    are updated and pass.
  - Files: `features/runner/runner-runs.tsx`, `features/expert/expert-jobs.tsx`,
    `features/requests/my-requests.tsx`, and their 3 tests

- [x] **A10. e2e and visual snapshots**
  - Acceptance:
    - The golden path follows one `PR-` ID from Mechanic to Parts desk to Expert, and
      checks "Next: Field expert installs it".
    - axe is clean on all routes, in both themes and in glove mode.
    - Snapshots are regenerated, and you review the diff before commit.
  - Verify: `pnpm e2e && pnpm e2e:visual --update-snapshots`
  - Files: `tests/e2e/golden-path.spec.ts`, `tests/e2e/accessibility.spec.ts`,
    `tests/e2e/visual.spec.ts-snapshots/*`

**Checkpoint A:** commit Track A, then mark `SPEC-role-flow.md` implemented and fold it
into `SPEC.md`.

## Track B: homepage jet story ([spec](../spec/SPEC-homepage-jet.md))

- [ ] **B1. Expert incident timeline and scene clock**
  - Acceptance:
    - `incident.ts` tells the expert story (Mechanic, Parts desk, Field expert) in about
      20 min.
    - `SCENES` holds 7 scenes with start and end times over a 16 s loop.
    - `sceneAt(ms)` wraps around at the loop end.
    - `runnerAt` / `RunnerPose` are removed.
  - Verify: `pnpm test features/home`
  - Files: `features/home/incident.ts`, `features/home/incident.test.ts`

- [ ] **B2. Drawings**
  - Acceptance:
    - A hand-sketched jet, the expert on a parachute with the part box, the mechanic with
      a tablet and speech bubble, wrench sparks, and the car driving off and rolling in.
    - Same stroke style as the car.
    - Each element's pose is set by `data-scene`; motion uses CSS keyframes with
      `transform` and `opacity` only.
  - Verify: screenshot every scene in the browser, at desktop and phone width.
  - Files: `features/home/sketch-car.tsx`, `features/home/sketch-jet.tsx`,
    `app/globals.css`

- [ ] **B3. Autoplay loop component**
  - Acceptance:
    - The loop starts when the drawing is in view, with no CTA. The old three-phase
      button is gone.
    - A pause/play icon button is shown.
    - It pauses when off screen or when the tab is hidden.
    - Reduced motion shows the final scene and the step list.
    - The drawing is `aria-hidden`, with a static story summary for screen readers.
    - New copy: "Back up in N minutes. One request, and the part and the expert drop
      right in. No phone calls."
  - Verify: browser check of the loop, pause, scrolling away and reduced motion.
  - Files: `features/home/stop-the-line.tsx` (renamed to `rescue-story.tsx`),
    `app/page.tsx`

- [ ] **B4. e2e for the homepage**
  - Acceptance (using `page.clock`):
    - The scene cycles 1 → 6 → 1 with no input.
    - Pause stops every animation.
    - Reduced motion has no running animations.
    - No "Stop the machine" control remains.
    - axe passes in both themes.
  - Verify: `pnpm e2e`
  - Files: `tests/e2e/home.spec.ts`, `tests/e2e/accessibility.spec.ts`

- [ ] **B5. Docs**
  - Acceptance:
    - `SPEC-homepage.md` points to the new delta, which is marked implemented.
    - The README text about the homepage is updated if it mentions the old button.
  - Verify: read-through.
  - Files: `spec/SPEC-homepage.md`, `spec/SPEC-homepage-jet.md`, `README.md`

**Checkpoint B:** `pnpm lint && pnpm test && pnpm build && pnpm e2e`, check that `/` is
`○` static, then commit Track B.
