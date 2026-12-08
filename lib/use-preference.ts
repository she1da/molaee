"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * A small UI preference (theme, simulation toggle, selected expert) kept in
 * localStorage and shared live across components and tabs. The server render
 * always uses `fallback`, so markup matches during hydration.
 */

const EVENT = "partrunner:preference";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function usePreference<T extends string>(key: string, fallback: T) {
  const storageKey = `partrunner:pref:${key}`;
  const value = useSyncExternalStore(
    subscribe,
    () => (window.localStorage.getItem(storageKey) as T | null) ?? fallback,
    () => fallback,
  );
  const setValue = useCallback(
    (next: T) => {
      window.localStorage.setItem(storageKey, next);
      window.dispatchEvent(new Event(EVENT));
    },
    [storageKey],
  );
  return [value, setValue] as const;
}
