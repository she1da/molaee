"use client";

import { useEffect, useState } from "react";

/**
 * The current time, refreshed on an interval. It is `null` during the server render and
 * the first client render, so relative times never cause a hydration mismatch.
 */
export function useNow(intervalMs = 30_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(timer);
  }, [intervalMs]);
  return now;
}
