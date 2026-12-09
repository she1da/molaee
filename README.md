# Partrunner

**Get the right spare part to a stopped machine, fast.**

![An 89-second demo: the homepage story plays, a mechanic requests a part for a stopped machine, the parts desk approves it and assigns an expert, the expert installs it, a runner delivers another part, and glove mode turns on](docs/demo.gif)

<sub>89 seconds, no sound: one request through all four roles, then glove mode. [Sharper MP4](docs/demo.mp4) · recorded by [`scripts/demo-video.mjs`](scripts/demo-video.mjs).</sub>

Partrunner is a car plant app for the four people who all need the same request to move: the **mechanic** at the stopped machine, the **parts desk** that approves and picks the part, the **runner** who brings it, and the **field expert** who fits parts that need a specialist. Each role gets its own screen. There is no login, the data stays in your browser, and every change shows up in every open tab within a second.

**[Live demo →](https://molaee.vercel.app)** · Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Radix UI · TanStack Query and Table · Vitest · Playwright · Storybook

## Try it in two minutes

1. Open **Mechanic** and pick the _Gear pump 16 cc/rev_. Choose _Line 4 · Packaging → Molder_ and _Machine down_. The expert option is already chosen because this part needs one.
2. Open **Parts desk** in a second tab. Your request is already at the top. Approve it and assign Lena Vogt.
3. Open **Field expert**, working as Lena, and move the job through _collected → on site → complete_.
4. Back on the mechanic's request, the timeline shows every step with its time.
5. Try **Runner** too: request a part with runner delivery, approve it and start picking on the parts desk, then collect it and mark it delivered as the runner.

Switch on **Simulate activity** to watch other mechanics' requests come in and move along by themselves. Press the hand button in the header for **glove mode**, which has large text and big buttons.

| Mechanic: request flow                             | Field expert (dark)                         | Phone                                                    |
| -------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------- |
| ![Request form](docs/screenshots/request-form.png) | ![Expert jobs](docs/screenshots/expert.png) | ![Mobile dispatch](docs/screenshots/mobile-dispatch.png) |

## Product decisions

- **Who does what, at a glance.** The role switcher reads as the flow itself: 1 the mechanic asks, 2 the parts desk approves, 3 a runner delivers or a field expert installs. Every role screen opens with your job and who gets the request next, and every request says whose move it is ("Next: Runner drops it off").
- **Urgency drives the board.** A _Machine down_ request that nobody has approved yet is highlighted and pinned to the top, with the longest wait first. Sorting by any column is one click away, and one more click returns to priority order.
- **Ask for what's on the part.** Search matches the part name, the part number printed on the old part, or the machine it came from.
- **One question per step.** The request form asks _where_, _how urgent_ and _how it should arrive_, then shows a review before sending. Each step is checked before you can continue, and Enter never sends early.
- **Safe defaults.** Parts that need a specialist always go with a field expert, who brings and installs them; the form and the API both enforce it. Any other part can be carried by a runner or by a field expert passing by. The parts desk can only assign experts with the right skills.
- **Glove mode for the shop floor.** People on the line wear gloves, have dirty hands and often read the screen from a step away. The hand button in the header makes all text 25 % larger and every button, field and tab at least 60 px tall. It's the same approach I've used designing for older adults: big targets, large type, nothing that needs a precise tap. It loads before the first paint, so there's no flash of the small layout, and it's remembered across visits.
- **Only valid actions.** The parts desk panel shows only the actions the order's status allows. Cancelling asks for a reason, and the mechanic sees it.

## Engineering decisions

Short architecture decision records are in [docs/adr](docs/adr):

1. [A fake API behind TanStack Query](docs/adr/0001-fake-api-behind-tanstack-query.md). It is async, has latency and failures, and can be replaced by a real backend by rewriting one file.
2. [One state machine for the API and the UI](docs/adr/0002-one-state-machine-for-server-and-ui.md). The same pure function validates writes, decides which buttons appear and computes optimistic updates.
3. [Server-rendered catalog, client-rendered orders](docs/adr/0003-static-catalog-client-orders.md). Part pages are prerendered HTML. Live data streams in with Cache Components.
4. [Live updates and ordered actions](docs/adr/0004-live-updates-and-ordered-actions.md). Tabs stay in sync through `BroadcastChannel`, and quick clicks on one order are applied in order.

```
app/                 routes: thin pages that compose features
features/            catalog · requests · dispatch · runner · expert · home (UI per domain)
components/ui        design-system primitives on Radix (Button, Sheet, ChoiceCards, …)
lib/domain           schemas, order state machine, who acts next, priority, timeline (pure)
lib/api              fake API, seed data, cross-tab sync, TanStack Query hooks
lib/catalog          parts, lines, experts (static reference data)
tests/e2e            Playwright: golden paths, live sync, keyboard, axe, homepage story, visual
docs/adr             architecture decision records
prototype/           the original Persian HTML prototype this project grew from
```

## Quality

- **Accessibility.** Every route passes axe with WCAG 2.2 AA rules in light and dark themes, with no serious or critical violations. Keyboard behaviour is tested as well: panels trap focus and return it to the row that opened them, each form step moves focus to its heading, and there is a skip link. Radio cards announce their title as the name and their description separately.
- **Tests.**
  - 122 unit and component tests (Vitest and Testing Library). Coverage is 100 % of lines in the domain logic and 95 % in the data layer.
  - 47 Playwright tests, covering desktop and a Pixel 7 viewport, including glove mode (every control at least 56 px, axe on every route).
  - 15 visual regression snapshots with `toHaveScreenshot`: each role's main screen, dark theme and glove mode, on desktop and phone. The clock is frozen so ages and times don't change between runs. Baselines are rendered in Playwright's Linux Docker image, which CI uses too, so `pnpm e2e:visual` gives the same pixels on Windows, macOS or Linux.
  - The tests caught real bugs during development: a form that sent from the last step, a stock limit the form never enforced, focus lost after closing a panel, and a race between quick clicks. Each fix is in the git history.
- **CI.** Every push runs formatting, lint, type checks, unit tests with coverage thresholds, a Storybook build, and e2e with axe and visual snapshots.
- **Performance.** The catalog and part pages are static. Client JavaScript only covers the interactive parts, and fonts are self-hosted with `next/font`. Lighthouse, mobile preset (simulated slow 4G and a 4× slower CPU):

| Page          | Performance | Accessibility | Best practices | SEO |
| ------------- | ----------- | ------------- | -------------- | --- |
| Home          | 81          | 100           | 100            | 100 |
| Parts catalog | 90          | 100           | 100            | 100 |
| Parts desk    | 87          | 100           | 100            | 100 |

<sub>One run against the live site on 9 December 2026. Largest Contentful Paint is 1.3–1.7 s and layout shift is 0 on all three; total blocking time (400–520 ms) is what holds performance back.</sub>

## Run it locally

Requires Node 22.12 or newer and pnpm. pnpm downloads the pinned Node 24 for this project automatically.

```bash
pnpm install
pnpm dev               # http://localhost:3000
pnpm test              # unit + component tests
pnpm e2e               # builds, starts and runs Playwright (first: pnpm exec playwright install chromium)
pnpm e2e:visual        # visual snapshots in Docker; add --update-snapshots to accept a change
pnpm storybook         # component workshop on http://localhost:6006
pnpm lint              # ESLint + route types + tsc
```

## Origin

Partrunner began as _Qate'eh-ras_, a Persian right-to-left prototype I built for appliance repair technicians ordering spare parts (see [`prototype/`](prototype)). This version moves the same workflow into a car plant and rebuilds it as a typed, tested, accessible product. The original spec and plan are in [`spec/`](spec/SPEC.md) and [`tasks/`](tasks).

**Next steps I'd take:** a real backend with authentication, Persian and right-to-left support (the prototype already has it), and notifications for the mechanic when the part is on its way.
