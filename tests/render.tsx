import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { vi } from "vitest";
import { createApi, type Api } from "@/lib/api/api";

/**
 * Points `getApi()` at a zero-latency API over jsdom's localStorage. Call from a test
 * file's top level: `vi.mock("@/lib/api/browser", () => fastBrowserApi())`.
 */
export function fastBrowserApi() {
  let api: Api | null = null;
  return {
    getApi: () => {
      api ??= createApi({ storage: window.localStorage });
      return api;
    },
  };
}

export function renderWithQuery(ui: ReactElement, options?: RenderOptions) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, { wrapper, ...options }),
  };
}

export const stored = () =>
  JSON.parse(window.localStorage.getItem("partrunner:db:v1") ?? "null") as {
    orders: {
      id: string;
      status: string;
      partId: string;
      requestedBy: string;
      runner?: string;
      delivery?: string;
    }[];
  } | null;

export { vi };
