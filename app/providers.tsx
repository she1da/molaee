"use client";

import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { getApi } from "@/lib/api/browser";
import { queryKeys } from "@/lib/api/hooks";
import { subscribeToChanges } from "@/lib/api/sync";
import { usePreference } from "@/lib/use-preference";

/** Refetch orders whenever any tab (including this one) writes to the store. */
function LiveSync() {
  const queryClient = useQueryClient();
  useEffect(
    () =>
      subscribeToChanges(() => void queryClient.invalidateQueries({ queryKey: queryKeys.orders })),
    [queryClient],
  );
  return null;
}

export const SIMULATION_INTERVAL_MS = 4000;

/** Generates fake shopfloor traffic while the "Simulate activity" switch is on. */
function SimulationRunner() {
  const [simulate] = usePreference<"on" | "off">("simulate", "off");
  useEffect(() => {
    if (simulate !== "on") return;
    const timer = window.setInterval(() => getApi().simulateStep(), SIMULATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [simulate]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 5_000, retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <LiveSync />
      <SimulationRunner />
      {children}
    </QueryClientProvider>
  );
}
