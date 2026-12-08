# 4. Live updates across tabs, and actions applied in order

Status: accepted · 2026-12-08

## Context

The demo should feel live. A request made in one tab should appear on the dispatcher's board in another within a second. A dispatcher who clicks "Approve" then "Start picking" quickly should not see the second click fail.

## Decision

- After every write, the API posts a message on a `BroadcastChannel`. Every tab, including the one that wrote, invalidates its order queries and refetches from storage. The message carries no data, so storage stays the single source of truth.
- Order actions use a TanStack Query mutation `scope` per order, so they run one after another. Lists refetch only when the last pending action settles. Broadcasts that arrive while this tab has actions in flight are ignored, so an older state never overwrites an optimistic one.

## Consequences

- The cross-tab update is covered by a Playwright test with a 1 s budget.
- A real backend would replace the channel with server events or a WebSocket. The invalidation logic stays the same.
- Two tabs writing to the same order at the same moment are resolved last-write-wins. That is acceptable for a demo, and the state machine rejects any transition that is no longer valid.
