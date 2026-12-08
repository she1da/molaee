"use client";

import { useRef } from "react";

/**
 * Radix dialogs return focus to their own Trigger. Ours open from table rows and menus
 * instead, so remember whatever had focus on open and restore it on close.
 */
export function useReturnFocus() {
  const previous = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      previous.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    },
    onCloseAutoFocus: (event: Event) => {
      if (previous.current?.isConnected) {
        event.preventDefault();
        previous.current.focus();
      }
    },
  };
}
