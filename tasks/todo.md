# Tasks: Partrunner V1

- [x] 1. Scaffold
  - Acceptance: legacy demos are in `prototype/`; Next 16 + TS strict + Tailwind v4 + ESLint + Prettier + Vitest are in place; CI workflow added
  - Verify: `pnpm lint && pnpm test && pnpm build`
- [x] 2. Domain model
  - Acceptance: Zod schemas, the order state machine, expert job stages and the priority comparator exist, and their tests pass
  - Verify: `pnpm test -- --coverage` (domain ≥ 90 %)
- [x] 3. Data layer
  - Acceptance: seed data, the localStorage repository, a fake API with latency and failure injection, BroadcastChannel sync and query hooks are in place
  - Verify: unit tests for the repository and API
- [x] 4. UI primitives + shell
  - Acceptance: tokens, light/dark theme, Button, Badge/Pill, Card, Input, Select, Dialog/Sheet, EmptyState and Skeleton exist; header has the role switcher, theme toggle and reset; Storybook runs
  - Verify: `pnpm build`, `pnpm build-storybook`
- [x] 5. Technician: catalog + part detail (T1, T2)
- [x] 6. Technician: request flow + my requests + timeline (T3, T4)
- [x] 7. Dispatcher: grid, KPIs, detail sheet actions (D1–D4)
- [x] 8. Field expert: jobs and stage progression (E1, E2)
- [x] 9. Live sync across tabs + simulate activity + reset (X1, X2)
- [x] 10. Playwright golden path, cross-tab test, axe on all routes (light and dark)
- [x] 11. README case study, ADRs, push to GitHub, Vercel setup notes

## Remaining (needs the user)

- [ ] Import the GitHub repo on vercel.com (one time), then put the production URL in README.md
- [ ] Run Lighthouse (mobile) on the production URL and record the scores (spec success criterion 4)
- [ ] One unassisted first-time run of the request flow, under 60 s (spec success criterion 2)
