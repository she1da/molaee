# 1. A fake API in the browser, behind TanStack Query

Status: accepted · 2026-12-08

## Context

Partrunner is a portfolio demo with no backend. It still has to behave like a networked app: loading states, failures, optimistic updates and several users changing the same data.

## Decision

`lib/api/api.ts` is an async API with the shape a real client would have (`listOrders`, `createOrder`, `updateOrder`). It stores data in `localStorage`, adds 150–400 ms of latency, and can fail at a configurable rate. Components never call it directly. They use TanStack Query hooks in `lib/api/hooks.ts`.

## Consequences

- Swapping in a real HTTP backend means rewriting one file. Hooks and components stay as they are.
- Loading, error and empty states are real, so they are designed and tested rather than imagined.
- Data is per browser. Two people on different machines do not share orders. The landing page says so.
