# 3. Server-rendered catalog, client-rendered orders

Status: accepted · 2026-12-08

## Context

Next.js 16 with Cache Components prerenders a static shell for each route and streams the dynamic parts. Partrunner has two kinds of data. Parts, lines and experts are reference data that rarely change. Orders change all the time and live in the browser.

## Decision

- Reference data lives in `lib/catalog/data.ts` and is rendered by Server Components. Every part page is prerendered with `generateStaticParams`.
- Order views are Client Components that read through TanStack Query. The server renders their skeletons.
- Anything that reads the URL (`usePathname`, `useSearchParams`, `params`) sits inside `<Suspense>`. Relative times come from a `useNow()` hook that starts as `null`, so the server and client render the same markup.

## Consequences

- The catalog and part pages are plain HTML: fast first paint, no layout shift, and a good Lighthouse score.
- Cache Components keeps up to three visited routes mounted but hidden. Components that hold temporary UI state, such as the dispatcher's open panel or the request form after sending, reset it themselves.
