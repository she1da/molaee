import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApi, type Api } from "./api";
import { queryKeys, useOrderAction, useOrders } from "./hooks";

let api: Api;
vi.mock("./browser", () => ({ getApi: () => api }));

let queryClient: QueryClient;
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
});

/** An API whose writes wait until the test releases them. */
function gatedApi(failWrites = false) {
  const base = createApi({ storage: window.localStorage });
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const gated: Api = {
    ...base,
    updateOrder: async (id, action) => {
      await gate;
      if (failWrites) throw new Error("Server said no");
      return base.updateOrder(id, action);
    },
  };
  return { api: gated, release };
}

describe("useOrderAction", () => {
  it("shows the change at once, before the server answers", async () => {
    const gated = gatedApi();
    api = gated.api;
    const orders = renderHook(() => useOrders(), { wrapper });
    await waitFor(() => expect(orders.result.current.isSuccess).toBe(true));
    const target = orders.result.current.data!.find((o) => o.status === "requested")!;

    const action = renderHook(() => useOrderAction(target.id), { wrapper });
    act(() => action.result.current.mutate({ type: "approve" }));

    await waitFor(() =>
      expect(
        queryClient
          .getQueryData<{ id: string; status: string }[]>(queryKeys.orders)
          ?.find((o) => o.id === target.id)?.status,
      ).toBe("approved"),
    );
    expect(action.result.current.isPending).toBe(true);
    gated.release();
    await waitFor(() => expect(action.result.current.isSuccess).toBe(true));
  });

  it("rolls the change back when the server refuses", async () => {
    const gated = gatedApi(true);
    api = gated.api;
    const orders = renderHook(() => useOrders(), { wrapper });
    await waitFor(() => expect(orders.result.current.isSuccess).toBe(true));
    const target = orders.result.current.data!.find((o) => o.status === "requested")!;

    const action = renderHook(() => useOrderAction(target.id), { wrapper });
    act(() => action.result.current.mutate({ type: "approve" }));
    gated.release();

    await waitFor(() => expect(action.result.current.isError).toBe(true));
    const after = queryClient.getQueryData<{ id: string; status: string }[]>(queryKeys.orders);
    expect(after?.find((o) => o.id === target.id)?.status).toBe("requested");
  });

  it("runs quick successive actions on one order in order", async () => {
    api = createApi({ storage: window.localStorage, latency: () => 20 });
    const orders = renderHook(() => useOrders(), { wrapper });
    await waitFor(() => expect(orders.result.current.isSuccess).toBe(true));
    const target = orders.result.current.data!.find(
      (o) => o.status === "requested" && o.delivery === "runner",
    )!;

    const action = renderHook(() => useOrderAction(target.id), { wrapper });
    act(() => {
      action.result.current.mutate({ type: "approve" });
      action.result.current.mutate({ type: "startPicking" });
      action.result.current.mutate({ type: "dispatch", runner: "Jonas Weber" });
    });

    await waitFor(async () => expect((await api.getOrder(target.id)).status).toBe("in_transit"));
  });
});
