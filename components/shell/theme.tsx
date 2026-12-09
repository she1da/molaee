"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { usePreference } from "@/lib/use-preference";

export type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "partrunner:pref:theme";

/**
 * Runs before first paint (inlined in <head>) so the page never flashes the wrong theme.
 * It also marks the page as scripted, so scroll reveals only hide content when JS can show it,
 * and turns on glove mode if it was chosen. Keep in sync with `applyTheme` and `applyGloveMode`.
 */
export const themeScript = `(function(){var h=document.documentElement;h.dataset.js="";try{var p=localStorage.getItem("${STORAGE_KEY}")||"system";var d=p==="dark"||(p==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);h.dataset.theme=d?"dark":"light";if(localStorage.getItem("partrunner:pref:glove")==="on")h.dataset.glove=""}catch(e){}})()`;

function applyTheme(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

const NEXT: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};
const LABEL: Record<ThemePreference, string> = {
  system: "Theme: match system",
  light: "Theme: light",
  dark: "Theme: dark",
};
const ICON = { system: Monitor, light: Sun, dark: Moon };

export function ThemeToggle() {
  const [theme, setTheme] = usePreference<ThemePreference>("theme", "system");

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const Icon = ICON[theme];
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(NEXT[theme])}
      aria-label={`${LABEL[theme]}. Switch to ${NEXT[theme]}.`}
      title={LABEL[theme]}
    >
      <Icon />
    </Button>
  );
}
