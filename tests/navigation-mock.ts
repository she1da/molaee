import { vi } from "vitest";

/** Stand-ins for Next's router hooks in unit tests. Shared by the setup file and tests. */
export const routerMock = { push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() };
export const navigationState = { pathname: "/", searchParams: new URLSearchParams() };
