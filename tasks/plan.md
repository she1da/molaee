# Plan: Partrunner V1

Source of truth: [spec/SPEC.md](../spec/SPEC.md)

## Components and dependencies

```
lib/domain  (types, schemas, state machines, priority)      ← pure, no deps
   ↑
lib/api     (seed, repository, fake latency, cross-tab sync, query hooks)
   ↑
components/ui (tokens, primitives)   app shell (role switcher, theme)
   ↑
features/catalog → features/requests → features/dispatch → features/expert
   ↑
simulation, e2e + a11y, README/ADRs, deploy
```

## Order

1. Scaffold + tooling + CI, because everything else depends on it.
2. Domain logic test-first, because each screen relies on the state machine.
3. Data layer, so the UI only ever talks to TanStack Query hooks.
4. Design-system primitives + app shell.
5. Vertical slices per role: technician (catalog → request → track), dispatcher, expert.
6. Live sync + simulation, e2e/a11y hardening, docs, deploy.

## Risks

| Risk | Mitigation |
|---|---|
| localStorage is unavailable during SSR, which causes hydration mismatches | Data pages render client-side through Query, and the server renders the shell and skeletons only |
| Cross-tab writes race | Each write is a read-modify-write of one JSON blob, followed by a broadcast that invalidates queries. Last write wins, which is acceptable for a demo |
| Storybook versions lag behind Next 16 | Use `@storybook/nextjs-vite`. If it fails, fall back to `@storybook/react-vite` and document it in an ADR |
| Scope creep | Anything not in the spec goes to Deferred |

## Checkpoints

- After step 3: `pnpm test` is green, with ≥90 % coverage on domain/api.
- After step 5: the golden path works by hand in all three roles.
- After step 6: CI is green, axe is clean, and Lighthouse is checked on the Vercel URL.
