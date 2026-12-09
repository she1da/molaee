"use client";

import { ExternalLink, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { AUTHOR } from "./author";
import {
  DOWNTIME_MINUTES,
  downtimeAt,
  formatDowntime,
  INCIDENT,
  LOCATION,
  SCENES,
  sceneAt,
} from "./incident";
import { RescueDrawing } from "./rescue-drawing";

const REDUCED = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

function usePageVisible() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => !document.hidden,
    () => true,
  );
}

/**
 * The homepage's centrepiece: one request gets a stopped line rolling again, drawn as a
 * loop that plays by itself. It runs only while it's on screen and the tab is visible, the
 * visitor can pause it, and with reduced motion it shows the last frame and the steps.
 */
export function RescueStory() {
  const figure = useRef<HTMLDivElement>(null);
  const [elapsed, setElapsed] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const reduced = useReducedMotion();
  const visible = usePageVisible();
  const playing = !reduced && !userPaused && inView && visible;

  useEffect(() => {
    const el = figure.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), {
      threshold: 0.2,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const step = now - last;
      last = now;
      setElapsed((ms) => ms + step);
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing]);

  const scene = SCENES[sceneAt(elapsed)]!;
  const shown = reduced ? "done" : scene.id;
  const fixed = shown === "done" || shown === "driveoff" || shown === "rollin";
  const minutes = reduced ? DOWNTIME_MINUTES : downtimeAt(elapsed);
  const machine = fixed
    ? { label: "Running again", className: "bg-(--st-delivered-bg) text-(--st-delivered)" }
    : { label: "Stopped", className: "bg-danger-soft text-danger" };

  return (
    <section
      aria-labelledby="rescue-heading"
      className="sketch-box relative overflow-hidden bg-surface"
    >
      <h2 id="rescue-heading" className="sr-only">
        How one request gets a stopped line rolling again
      </h2>
      <p className="sr-only">
        A car on {LOCATION} breaks down. Alex, the mechanic, sends one request. The parts desk
        approves it, and Lena, a field expert, brings the part and installs it with Alex. The line
        is running again after {DOWNTIME_MINUTES} minutes.
      </p>

      {/* The drawing */}
      <div
        ref={figure}
        className="paper flex flex-col gap-4 border-b-2 border-dashed border-line-strong bg-surface-2 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium">{LOCATION}</p>
          <div className="flex items-center gap-2">
            <p
              aria-hidden
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
                machine.className,
              )}
            >
              <span className="size-2.5 rounded-full bg-current" />
              {machine.label}
            </p>
            {!reduced && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play animation" : "Pause animation"}
                className="grid size-9 place-items-center rounded-full text-muted ring-1 ring-line-strong transition-colors hover:bg-surface hover:text-ink glove:size-14"
              >
                {userPaused ? (
                  <Play aria-hidden className="size-4" />
                ) : (
                  <Pause aria-hidden className="size-4" />
                )}
              </button>
            )}
          </div>
        </div>
        <figure
          aria-hidden
          className="flex flex-col items-center gap-1"
          data-story-scene={shown}
          data-playing={playing}
        >
          <RescueDrawing scene={shown} paused={!playing} />
          <figcaption
            className={cn(
              "text-center font-hand text-3xl font-bold text-pretty sm:text-4xl",
              !fixed && "text-danger",
            )}
          >
            {reduced ? "vroom! Off the line again." : scene.caption}
          </figcaption>
        </figure>
      </div>

      {/* What it means */}
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div aria-hidden>
          <p className="text-sm font-medium text-muted">Downtime</p>
          <p
            className={cn(
              "font-hand text-6xl leading-none font-bold tabular-nums sm:text-7xl",
              !fixed && "text-danger",
            )}
          >
            {formatDowntime(minutes)}
          </p>
        </div>

        {reduced && (
          <ol className="flex flex-col gap-1.5 text-sm" aria-label="What happened">
            {INCIDENT.map((step) => (
              <li key={step.minute} className="flex gap-3">
                <span className="w-14 shrink-0 font-hand text-lg leading-tight font-bold">
                  +{step.minute} min
                </span>
                <span>
                  <span className="font-medium">{step.role}:</span> {step.log}
                </span>
              </li>
            ))}
          </ol>
        )}

        <p className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Back up in {DOWNTIME_MINUTES} minutes. One request, and the part and the expert drop right
          in. No phone calls.
        </p>
        <Signature />
      </div>
    </section>
  );
}

function Signature() {
  return (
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
  );
}
