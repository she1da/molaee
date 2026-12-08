# 2. One order state machine, used by the API and the UI

Status: accepted · 2026-12-08

## Context

An order moves through `requested → approved → picking → in_transit → delivered`, or `cancelled`. Expert deliveries replace the middle steps with the expert's own job stages. Each role may only take some actions at each step. Rules like these tend to get copied into buttons, API handlers and tests, and the copies drift apart.

## Decision

`lib/domain/order-machine.ts` is pure TypeScript with no React:

- `availableActions(order)` lists what may happen next.
- `applyAction(order, action, now)` returns the next order or throws a `DomainError`.

The API uses it to validate writes. The UI uses it to decide which buttons to show, and to compute optimistic updates before the API answers.

## Consequences

- The UI can't offer an action the API would reject, and the optimistic state matches what the API will store.
- The rules have 100 % line coverage from fast unit tests, with no DOM involved.
- Time is passed in (`now`), so the functions are deterministic and the seed data is built by replaying real actions.
