"use client";

import { AlertTriangle, ClipboardList, HardHat, Pause, Play, Wrench } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import { EXPERT_STAGE_LABEL } from "@/lib/domain/labels";
import type { OrderStatus } from "@/lib/domain/schemas";
import { cn } from "@/lib/utils";

type Role = "Technician" | "Dispatcher" | "Field expert";

const ROLE_ICON = { Technician: Wrench, Dispatcher: ClipboardList, "Field expert": HardHat };

/** One request's real path through the app, as the three roles see it. */
const STEPS: { role: Role; status: OrderStatus; time: string; log: string }[] = [
  {
    role: "Technician",
    status: "requested",
    time: "07:41",
    log: "Alex requests it at Line 4 · Molder",
  },
  {
    role: "Dispatcher",
    status: "approved",
    time: "07:43",
    log: "Dispatcher approves, top of the board",
  },
  { role: "Field expert", status: "picking", time: "07:44", log: "Lena Vogt accepts the job" },
  { role: "Field expert", status: "in_transit", time: "07:52", log: EXPERT_STAGE_LABEL.picked_up },
  { role: "Field expert", status: "in_transit", time: "08:01", log: EXPERT_STAGE_LABEL.on_site },
  {
    role: "Technician",
    status: "delivered",
    time: "08:09",
    log: "Installed. Line 4 is running again",
  },
];

const LAST = STEPS.length - 1;
const STEP_MS = 1700;
const HOLD_STEPS = 2; // pause on the finished state before looping

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True on the server and under reduced motion, so the finished state renders first. */
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}

export function FlowDemo() {
  const reducedMotion = useReducedMotion();
  // null until the loop starts: show the finished request until then.
  const [tick, setTick] = useState<number | null>(null);
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const playing = choice ? choice === "play" : !reducedMotion;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setTick((t) => (t === null || t >= LAST + HOLD_STEPS ? 0 : t + 1)),
      STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  const index = Math.min(tick ?? LAST, LAST);
  const step = STEPS[index] ?? STEPS[LAST]!;
  const RoleIcon = ROLE_ICON[step.role];

  return (
    <figure className="relative">
      <div
        aria-hidden
        className={cn(
          "absolute -inset-6 -z-10 rounded-4xl bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_35%,transparent),transparent)] opacity-60 blur-2xl",
          playing && "motion-safe:animate-[pr-glow_6s_ease-in-out_infinite]",
        )}
      />
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-black/5">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-2.5">
          <span className="font-mono text-xs text-muted">PR-1042</span>
          <span
            key={step.role}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium ring-1 ring-line motion-safe:animate-[pr-rise_0.4s_ease-out]"
          >
            <RoleIcon aria-hidden className="size-3.5" />
            {step.role}
          </span>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-lg font-semibold">Gear pump 16 cc/rev</p>
              <p className="text-sm text-muted">Line 4 · Packaging, Molder</p>
            </div>
            <Badge tone="urgent">
              <AlertTriangle aria-hidden />
              Machine down
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <span key={step.status} className="motion-safe:animate-[pr-rise_0.4s_ease-out]">
              <StatusBadge status={step.status} />
            </span>
            <div className="flex flex-1 gap-1" aria-hidden>
              {STEPS.map((s, i) => (
                <span
                  key={s.time}
                  className={cn(
                    "h-1.5 flex-1 rounded-full bg-line transition-colors duration-500",
                    i < index && "bg-primary",
                    i === index && "bg-accent",
                  )}
                />
              ))}
            </div>
          </div>

          <ol className="flex min-h-54 flex-col gap-2 text-sm" aria-label="Request history">
            {STEPS.slice(0, index + 1).map((s, i) => (
              <li
                key={s.time}
                className={cn(
                  "flex items-baseline gap-3 rounded-lg px-3 py-1.5 motion-safe:animate-[pr-rise_0.4s_ease-out]",
                  i === index ? "bg-surface-2 font-medium" : "text-muted",
                )}
              >
                <time className="font-mono text-xs">{s.time}</time>
                {s.log}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-3 text-xs text-muted">
        <span>One request, three people, 28 minutes from stop to running.</span>
        <button
          type="button"
          onClick={() => setChoice(playing ? "pause" : "play")}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-ink hover:bg-surface-2"
          aria-label={playing ? "Pause the animation" : "Play the animation"}
        >
          {playing ? (
            <Pause aria-hidden className="size-3.5" />
          ) : (
            <Play aria-hidden className="size-3.5" />
          )}
          {playing ? "Pause" : "Play"}
        </button>
      </figcaption>
    </figure>
  );
}
