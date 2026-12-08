"use client";

import {
  ClipboardList,
  ExternalLink,
  FastForward,
  Package,
  Power,
  RotateCcw,
  Wrench,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import { cn } from "@/lib/utils";
import {
  DOWNTIME_MINUTES,
  formatDowntime,
  INCIDENT,
  LOCATION,
  MS_PER_MINUTE,
  runnerAt,
  stepAt,
  type Role,
} from "./incident";
import { AUTHOR } from "./author";
import { SketchCar } from "./sketch-car";

type Phase = "running" | "down" | "restored";

const ROLE_ICON: Record<Role, typeof Wrench> = {
  Mechanic: Wrench,
  "Parts desk": ClipboardList,
  "Parts runner": Package,
};

const LINE_STATE: Record<Phase, { label: string; className: string }> = {
  running: { label: "Running", className: "bg-(--st-delivered-bg) text-(--st-delivered)" },
  down: { label: "Stopped", className: "bg-danger-soft text-danger" },
  restored: { label: "Running again", className: "bg-(--st-delivered-bg) text-(--st-delivered)" },
};

/**
 * The homepage's centrepiece: the visitor stops a machine and watches one request get it
 * running again, then meets the person who built the app. Nothing moves until they press
 * the button, and one button (never disabled, so focus stays put) drives every phase.
 */
export function StopTheLine() {
  const [phase, setPhase] = useState<Phase>("running");
  const [minute, setMinute] = useState(0);
  const startedAt = useRef(0);

  useEffect(() => {
    if (phase !== "down") return;
    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt.current) / MS_PER_MINUTE;
      if (elapsed >= DOWNTIME_MINUTES) {
        setMinute(DOWNTIME_MINUTES);
        setPhase("restored");
      } else {
        setMinute(elapsed);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [phase]);

  function onPress() {
    if (phase === "down") {
      setMinute(DOWNTIME_MINUTES);
      setPhase("restored");
      return;
    }
    startedAt.current = performance.now();
    setMinute(0);
    setPhase("down");
  }

  const index = stepAt(minute);
  const step = INCIDENT[index]!;
  const RoleIcon = ROLE_ICON[step.role];
  const machine = LINE_STATE[phase];
  const announcement =
    phase === "running"
      ? ""
      : phase === "down"
        ? `${step.role}: ${step.log}.`
        : `Line 3 is running again after ${DOWNTIME_MINUTES} minutes. Built by ${AUTHOR.name}.`;

  return (
    <section
      aria-labelledby="stop-heading"
      className={cn(
        "sketch-box relative overflow-hidden bg-surface transition-colors duration-500",
        phase === "down" && "border-danger",
      )}
    >
      <h2 id="stop-heading" className="sr-only">
        Try it: stop a machine
      </h2>

      {/* Machine */}
      <div className="paper flex flex-col gap-4 border-b-2 border-dashed border-line-strong bg-surface-2 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium">{LOCATION}</p>
          <p
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
              machine.className,
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-2.5 rounded-full bg-current",
                phase === "down" && "motion-safe:animate-pulse",
              )}
            />
            {machine.label}
          </p>
        </div>
        <SketchCar state={phase} runner={runnerAt(index, phase === "restored")} />
      </div>

      {/* Story */}
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-muted">Downtime</p>
            <p
              aria-hidden
              className={cn(
                "font-hand text-6xl leading-none font-bold tabular-nums sm:text-7xl",
                phase === "down" && "text-danger",
              )}
            >
              {formatDowntime(minute)}
            </p>
          </div>
          {phase !== "running" && (
            <p className="sketch-circle inline-flex items-center gap-1.5 bg-surface-2 px-3 py-1 text-sm font-medium">
              <RoleIcon aria-hidden className="size-4" />
              {step.role}
            </p>
          )}
        </div>

        <div className="min-h-64">
          {phase === "running" ? (
            <p className="text-lg text-pretty">
              You&apos;re Alex, a mechanic on Line 3. Press the button: a robot cell breaks, the car
              on the line goes nowhere, and you watch one request get it rolling again.
            </p>
          ) : phase === "down" ? (
            <ol className="flex flex-col gap-2" aria-label="What happens next">
              {INCIDENT.slice(0, index + 1).map((s, i) => (
                <li
                  key={s.minute}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 motion-safe:animate-[pr-rise_0.4s_ease-out]",
                    i === index ? "bg-surface-2 font-medium" : "text-muted",
                  )}
                >
                  <span className="w-16 shrink-0 font-hand text-xl font-bold whitespace-nowrap">
                    +{s.minute} min
                  </span>
                  <span className="flex-1">{s.log}</span>
                  {i === index && <StatusBadge status={s.status} className="max-sm:hidden" />}
                </li>
              ))}
            </ol>
          ) : (
            <Signature />
          )}
        </div>

        <button
          type="button"
          onClick={onPress}
          className={cn(
            "sketch-box-alt inline-flex h-16 w-full items-center justify-center gap-3 text-lg font-semibold transition-colors focus-visible:outline-offset-4 [&_svg]:size-6",
            phase === "running" && "bg-danger text-white hover:brightness-110 dark:text-bg",
            phase === "down" && "bg-surface-2 text-ink ring-1 ring-line-strong hover:bg-line",
            phase === "restored" && "bg-primary text-primary-ink hover:bg-primary-hover",
          )}
        >
          {phase === "running" && (
            <>
              <Power aria-hidden />
              Stop the machine
            </>
          )}
          {phase === "down" && (
            <>
              <FastForward aria-hidden />
              Skip to the end
            </>
          )}
          {phase === "restored" && (
            <>
              <RotateCcw aria-hidden />
              Stop it again
            </>
          )}
        </button>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  );
}

function Signature() {
  return (
    <div className="flex flex-col gap-4 motion-safe:animate-[pr-rise_0.6s_ease-out]">
      <p className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
        Back up in {DOWNTIME_MINUTES} minutes. A mechanic, the parts desk and a runner. One request,
        no phone calls.
      </p>
      <div className="sketch-box-alt flex items-center gap-4 bg-surface-2 p-4">
        <span
          aria-hidden
          className="sketch-circle grid size-14 shrink-0 place-items-center bg-accent font-hand text-3xl font-bold text-accent-ink"
        >
          {AUTHOR.initials}
        </span>
        <div className="flex flex-col gap-1">
          <p>
            Built by <strong className="font-semibold">{AUTHOR.name}</strong>.{" "}
            <span className="text-muted">{AUTHOR.credo}</span>
          </p>
          <a
            href={AUTHOR.github}
            className="inline-flex w-fit items-center gap-1 font-medium underline underline-offset-4"
          >
            See my work on GitHub
            <ExternalLink aria-hidden className="size-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
