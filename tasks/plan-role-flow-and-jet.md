# Plan: Role flow + homepage jet story

Sources of truth:
- [spec/SPEC-role-flow.md](../spec/SPEC-role-flow.md) (approved)
- [spec/SPEC-homepage-jet.md](../spec/SPEC-homepage-jet.md) (approved)

Task list: [todo-role-flow-and-jet.md](todo-role-flow-and-jet.md). The V1 plan in
`plan.md` / `todo.md` is left untouched.

## Two independent tracks

The two specs share no code, apart from the status words in `lib/domain/labels.ts`. They
can ship as two separate commits, or two PRs. **Role flow goes first**, because it fixes
the actual complaint.

```
Track A: role flow                          Track B: homepage jet story
lib/domain/flow.ts (nextActor, steps)       features/home/incident.ts (expert story, sceneAt)
lib/domain/labels.ts (one vocabulary)          ↓
   ↓                                        drawings: jet, parachute expert, tablet, sparks
components: RoleIntro, StepIndicator,          ↓
            RequestSummary, flow RoleNav    StopTheLine → autoplaying loop with pause
   ↓                                           ↓
screens: /parts /requests /dispatch         e2e + a11y on /
         /runner /expert
   ↓
e2e golden path + visual snapshots
```

## Key technical decisions

- **"Who acts next" is a pure function** in `lib/domain/flow.ts`, built on
  `availableActions` / `STATUS_FOR_STAGE`. It doesn't add a new rule. Components call it
  and never branch on status themselves.
- **One step model** feeds both the homepage `LifecycleStrip` and the new compact
  `StepIndicator`, so the two drawings can't drift apart.
- **Status labels:** `STATUS_SHORT` is deleted and `STATUS_LABEL` takes its short
  values. Every importer is updated in the same task, so typecheck catches anything
  missed.
- **"Working as" stays as the label text**, so existing tests and screen-reader names
  keep working.
- **The animation scene is driven by one JS clock.** A `requestAnimationFrame` loop sets
  `data-scene`; CSS keyframes handle the motion inside each scene. As a result:
  - pause, off-screen and hidden-tab all stop the same single clock;
  - e2e can use Playwright's `page.clock` to fast-forward instead of waiting 32 s.
- **Motion is only `transform` and `opacity`** on SVG groups. No libraries are added and
  `/` stays static.

## Risks and how they're handled

| Risk | Mitigation |
|---|---|
| Visual snapshots change on every role screen | Expected. Regenerate them with `pnpm e2e:visual --update-snapshots` (needs Docker), then show you the diff before committing (the spec says "ask first"). |
| Wording changes break text-based tests | Update the tests in the same task as the copy, and run the whole suite at each checkpoint. |
| The animation looks fine in the code but wrong on screen | Check every scene in the browser with screenshots (a frame per scene) before writing e2e, at desktop and phone width. |
| A looping animation fails axe or 2.2.2 | Pause button, reduced-motion still frame and an `aria-hidden` drawing are each covered by a test (spec criteria 3–4). |
| Glove mode layouts break with the new intro and nav | The visual snapshots already include glove mode on desktop and phone. |

## Checkpoints

1. **After A1–A3** (domain and vocabulary): `pnpm lint && pnpm test`, then grep for the
   old words.
2. **After A4–A9** (components and screens): `pnpm lint && pnpm test && pnpm build`,
   plus a manual pass through all five routes in light, dark and glove mode, desktop and
   phone.
3. **After A10** (e2e and snapshots): `pnpm e2e`, then `pnpm e2e:visual`. You review the
   snapshot diff, then Track A is committed.
4. **After B1–B3:** check each scene in the browser, plus reduced motion, at desktop and
   phone width.
5. **After B4–B5:** `pnpm lint && pnpm test && pnpm build && pnpm e2e`. Confirm `/` is
   still `○` static, then commit Track B.
