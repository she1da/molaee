# Spec: Partrunner — V1

Status: approved · 2026-12-08
Name: **Partrunner**

## Objective

Build an English, production-quality portfolio project that rebuilds the Qate'eh-ras
spare-parts demos (`requestPart.html`, `simplest.html`) as a clean Next.js + TypeScript app.
It targets a **Product Engineer (frontend focus)** role at a manufacturing-AI company. The
company's stack is Next.js, React 19, TypeScript, Tailwind, Radix, TanStack, Storybook,
Vitest and Playwright. Their stated priorities are usability without training, frontend
fundamentals (a11y, performance, maintainability), complex workflows made simple, data
grids and real-time state.

**Domain reframe.** The original demos cover household-appliance parts sent to repair
technicians. Partrunner moves the same workflow onto a **factory shopfloor**: a machine is
down, and the maintenance technician needs a spare part delivered to the line, with or
without a field expert to install it. The logic stays the same. Only the domain changes,
so it matches what the reviewer's own customers do.

**Users (three roles, switchable in the app header, no login):**

| Role | Original view | Job to be done |
|---|---|---|
| Technician | تعمیرکار | Find the right part for a down machine and request it in under a minute. Track the request after that. |
| Dispatcher | پشتیبانی | See every open request at once and handle the urgent ones first: approve, assign, dispatch or cancel. |
| Field expert | کارشناس | Accept a job and report progress step by step until the part is installed. |

**User stories / acceptance criteria**

Technician
- T1. Browse a catalog of ~20 industrial parts. Filter by category (motion, hydraulics,
  sensors, electrical, pneumatics) and search by name, part number or compatible machine.
  Results update as you type.
- T2. A part's detail page shows the part number, compatible machines, stock level (in
  stock / low / out) and unit cost. It flags parts that need an expert to install.
- T3. Requesting a part is a short multi-step flow:
  1. Choose the location: line and station.
  2. Set the urgency: *Machine down* or *Planned*.
  3. Choose the delivery: *Runner* (≈20 min) or *Runner + field expert* (≈45 min). Parts that need an expert always go with a field expert, with no runner option; any other part can be carried by a runner or by a field expert who collects it.
  4. Review the request and submit it.

  Every step validates its input, and the Back button keeps what you entered.
- T4. "My requests" lists your requests with a status pill. Each request has a detail
  page with a status timeline.

Dispatcher
- D1. A board of all requests in a data grid (TanStack Table) with these columns: ID,
  part, line/station, urgency, delivery, status, age. You can sort, filter by status
  and delivery, and search by text. *Machine down* + *Requested* rows sort to the top
  and are highlighted.
- D2. KPI strip with one count per status. Clicking a count filters the grid.
- D3. Selecting a row opens a detail panel (Radix Dialog/Sheet) with every action that
  is valid for the current status:
  - Approve
  - Assign a runner (name field)
  - Assign an expert (only experts with matching skills are offered)
  - Mark dispatched
  - Mark delivered
  - Cancel (needs confirmation)

  Actions that the status doesn't allow are not shown.
- D4. Order lifecycle: `requested → approved → picking → in_transit → delivered`, and
  `cancelled` from any state before `delivered`. Expert deliveries add expert job
  stages instead of the manual dispatch steps.

Field expert
- E1. A job list for the selected expert: open jobs they can accept, plus their active
  and completed jobs.
- E2. An active job moves through `accepted → picked_up → on_site → completed`
  (mapped to order status `picking → in_transit → in_transit → delivered`). One primary button advances it, and each step records a timestamp.
  The technician's timeline and the dispatcher's grid reflect every step.

Cross-cutting
- X1. **Live updates:** all three roles share one store. Open the dispatcher in one
  browser tab and the technician in another, and a change made in either tab shows up in
  the other within 1 s (BroadcastChannel). A "Simulate activity" toggle makes demo
  traffic, such as new requests and expert progress, so the board feels alive.
- X2. Seed data loads on first visit. A "Reset demo" action restores it.
- X3. Light and dark themes: follows the OS setting, with a manual toggle.
- X4. Responsive from 360 px wide. The technician flow is designed mobile-first and the
  dispatcher board desktop-first. Both stay usable at either size.
- X5. Loading, empty and error states on every data view. No blank screens.

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript (`strict`, `noUncheckedIndexedAccess`)
- Tailwind CSS v4, Radix UI primitives (shadcn/ui-style local components, owned in-repo)
- TanStack Query (data access over the fake API), TanStack Table (dispatcher grid)
- Zod (schemas for orders and form validation), react-hook-form for the request flow
- Small UI utilities: clsx, tailwind-merge, class-variance-authority, lucide-react (icons)
- Storybook 9 (components and states), Vitest + Testing Library (unit and component),
  Playwright + @axe-core/playwright (e2e and accessibility)
- ESLint (next config) + Prettier, GitHub Actions CI, Vercel hosting
- Node ≥ 20.9 (installed: 20.19.3), pnpm (installed: 12.x). Exact versions are pinned
  to the latest stable at scaffold time.

**Data layer:** no real backend in V1. The `lib/api` module wraps a client-side
repository persisted to `localStorage`. It is async, with 150–400 ms of simulated
latency and an injectable failure rate. Components only talk to it through TanStack
Query hooks, so a real HTTP backend can replace it later without touching the UI.

## Commands

```
Install:      pnpm install
Dev:          pnpm dev                 # http://localhost:3000
Build:        pnpm build
Start:        pnpm start
Lint:         pnpm lint                # eslint + tsc --noEmit
Format:       pnpm format              # prettier --write .
Unit tests:   pnpm test                # vitest run
Coverage:     pnpm test -- --coverage
E2E + a11y:   pnpm e2e                 # playwright test (builds + starts app)
Storybook:    pnpm storybook           # http://localhost:6006
CI (local):   pnpm lint && pnpm test && pnpm build && pnpm e2e
```

## Project Structure

Lives at the root of the existing repo `github.com/she1da/molaee` (public). The
original Persian HTML prototypes move to `prototype/` and are not part of the app build.

```
molaee/
  prototype/                → original Qate'eh-ras HTML demos (reference only)
  app/                      → routes (App Router)
    (technician)/parts/…    → catalog, part detail, request flow, my requests
    dispatch/               → dispatcher board
    expert/                 → field-expert jobs
    layout.tsx, page.tsx    → shell, role switcher, landing that explains the demo
  components/ui/            → design-system primitives (Button, Dialog, Pill, …)
  features/<domain>/        → catalog/, requests/, dispatch/, expert/ — components + hooks
  lib/domain/               → types, Zod schemas, order state machine (pure, no React)
  lib/api/                  → fake API, repository, seed data, BroadcastChannel sync
  lib/utils/
  tests/e2e/                → Playwright specs
  *.test.ts(x)              → unit/component tests colocated with source
  *.stories.tsx             → stories colocated with components
  docs/adr/                 → short architecture decision records
  .github/workflows/ci.yml
  README.md                 → case study: problem, users, decisions, screenshots, links
```

## Code Style

- Functional components and named exports, with one component per file. Files use
  kebab-case and components use PascalCase.
- Business rules live in `lib/domain` as pure functions. Components never decide
  whether a status transition is legal.
- Server Components are the default. `"use client"` goes only on interactive leaves.
- No `any`. Domain types come from Zod schemas.
- Tailwind classes only use design tokens (CSS variables), never raw hex values.

```ts
// lib/domain/order-machine.ts
export const transitions = {
  requested:  ["approved", "cancelled"],
  approved:   ["picking", "cancelled"],
  picking:    ["in_transit", "cancelled"],
  in_transit: ["delivered", "cancelled"],
  delivered:  [],
  cancelled:  [],
} as const satisfies Record<OrderStatus, readonly OrderStatus[]>;

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return (transitions[from] as readonly OrderStatus[]).includes(to);
}
```

Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).

## Testing Strategy

| Level | Tool | Covers |
|---|---|---|
| Unit | Vitest | Order state machine, expert-job stages, schemas, sorting/priority, fake-API repository |
| Component | Vitest + Testing Library | Request flow steps and validation, grid filters, dispatcher action panel |
| Visual/states | Storybook | Every UI primitive and feature component in loading, empty and error states |
| E2E | Playwright (Chromium + mobile viewport) | Golden path: technician requests a part, dispatcher approves and assigns an expert, expert completes the job, technician sees *Delivered*. Plus the cross-tab live update |
| A11y | @axe-core/playwright | Zero serious or critical violations on every route, in light and dark |

Coverage target: ≥ 90 % lines for `lib/domain` and `lib/api`, ≥ 70 % overall.
CI runs lint, typecheck, unit, build and e2e on every push and PR.

## Boundaries

- **Always:** run lint, tests and build before each commit. Keep business rules in
  `lib/domain` and covered by tests. Meet WCAG 2.2 AA (keyboard and visible focus,
  4.5:1 contrast). Write the UI copy in English.
- **Ask first:** dependencies beyond the Tech Stack list; creating the GitHub repo;
  pushing; connecting or deploying to Vercel; anything that makes the repo public.
- **Never:** commit secrets or `.env*`; include the proposal `.docx`/`.pdf` or any
  Persian business documents in the new repo; use the target company's name, logo or
  branding in the app; fake customer logos or testimonials.

## Success Criteria

1. The golden-path e2e test passes in CI on Chromium desktop and on a mobile viewport.
2. A first-time visitor completes a part request without instructions in under 60 s.
   To check this, the user does one unassisted run before release.
3. axe reports 0 serious or critical violations on all routes, in both themes. Every
   flow can be completed with the keyboard alone.
4. Lighthouse (mobile, production URL): Performance ≥ 90; Accessibility, Best
   Practices and SEO ≥ 95.
5. `pnpm lint` and `tsc` are clean, with no `any`, `@ts-ignore` or skipped tests.
   Domain and API coverage is ≥ 90 %.
6. A change in one tab appears in a second tab within 1 s.
7. The app is deployed on Vercel from `main`, and each PR gets a preview URL.
8. The README has a 1-paragraph pitch, 3+ screenshots or a GIF, an architecture
   overview, the key decisions (linking ADRs) and the live URL. It also says the
   project is based on the author's own Qate'eh-ras prototype.

## Out of Scope (Deferred)

- Real backend, database and authentication: the repository interface keeps this
  swappable, and it isn't needed to show frontend craft.
- Persian/RTL locale and i18n: a strong V2 story (the original is RTL Persian), but it
  doubles the copy and QA work.
- Payments: they don't fit the factory reframe, where cost approval replaces payment.
- Maps and live courier GPS: high effort and low signal for this role.
- Visual regression snapshots (Chromatic/Playwright screenshots): add once the UI
  settles.
- Push and email notifications, multiple plants/tenants, inventory management.

## Changes since V1

Shipped changes are described in delta specs next to this file:
[SPEC-homepage.md](SPEC-homepage.md), [SPEC-car-plant.md](SPEC-car-plant.md) and
[SPEC-role-flow.md](SPEC-role-flow.md). The roles are Mechanic, Parts desk, Runner and
Field expert, and each screen says who acts next.

## Decisions (resolved questions)

1. Domain: factory shopfloor reframe.
2. Name: Partrunner.
3. Location: root of `github.com/she1da/molaee`, legacy demos moved to `prototype/`.
4. Publishing: push to that GitHub remote; the user imports it on vercel.com once.
5. Repo is public.
