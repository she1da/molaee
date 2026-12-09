"use client";

import { Hand } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { usePreference } from "@/lib/use-preference";

export type GloveMode = "on" | "off";

/**
 * Glove mode: large text and big buttons for people wearing work gloves, with dirty
 * hands or reading the screen from a step away. It sets `data-glove` on <html>; the root
 * font size grows (so every rem-based size grows with it) and the `glove:` variant
 * makes buttons and form controls taller still. `themeScript` applies it before paint.
 */
export function applyGloveMode(mode: GloveMode) {
  if (mode === "on") document.documentElement.dataset.glove = "";
  else delete document.documentElement.dataset.glove;
}

export function GloveModeToggle() {
  const [mode, setMode] = usePreference<GloveMode>("glove", "off");

  useEffect(() => applyGloveMode(mode), [mode]);

  const on = mode === "on";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-pressed={on}
      aria-label="Glove mode: large text and big buttons"
      title={on ? "Glove mode is on" : "Glove mode: large text and big buttons"}
      onClick={() => setMode(on ? "off" : "on")}
      className="aria-pressed:bg-accent aria-pressed:text-accent-ink aria-pressed:hover:brightness-95"
    >
      <Hand />
    </Button>
  );
}
