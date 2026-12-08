import { useId } from "react";
import { cn } from "@/lib/utils";
import type { RunnerPose } from "./incident";

export type CarState = "running" | "down" | "restored";

function caption(state: CarState, runner: RunnerPose) {
  if (state === "running") return "Line 3 builds little red cars.";
  if (state === "restored") return "vroom! Off the line again.";
  if (runner === "running") return "Here comes Jonas with the part!";
  if (runner === "arrived") return "Got it! Alex is fitting it now.";
  return "clunk! A robot sensor failed.";
}

const INK = "var(--ink)";
const RED = "#e2483a";
const GLASS = "#cfe9f5";

/** Shared look for the wobbly ink lines; pathLength lets them "draw" themselves in. */
const line = {
  fill: "none",
  stroke: INK,
  strokeWidth: 3.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  pathLength: 1,
  className: "sketch-line",
} as const;

const BODY =
  "M48 146 C44 124 58 108 86 104 C100 74 136 56 188 58 C238 60 262 84 278 104 C304 108 316 124 314 146 C300 150 290 150 284 148 M232 148 L144 148 M90 148 C70 150 54 150 48 146";
const BODY_FILL =
  "M48 146 C44 124 58 108 86 104 C100 74 136 56 188 58 C238 60 262 84 278 104 C304 108 316 124 314 146 Z";

function Wheel({ cx, loose = false }: { cx: number; loose?: boolean }) {
  return (
    <g
      className="transition-transform duration-700 ease-out"
      style={{
        transformOrigin: `${cx}px 150px`,
        transform: loose ? "translate(-78px, 2px) rotate(-320deg)" : "none",
      }}
    >
      <g className="sketch-wheel" style={{ transformOrigin: `${cx}px 150px` }}>
        <circle cx={cx} cy={150} r={23} fill="#2b302f" />
        <circle cx={cx} cy={150} r={23} {...line} />
        <circle cx={cx} cy={150} r={9} fill="#efe9da" stroke={INK} strokeWidth={2.5} />
        <path
          d={`M${cx - 15} 150 L${cx - 10} 150 M${cx + 10} 150 L${cx + 15} 150`}
          stroke="#efe9da"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

function Puff({ x, y, r, delay }: { x: number; y: number; r: number; delay: number }) {
  return (
    <path
      className="sketch-smoke"
      style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }}
      d={`M${x - r} ${y} c0 -${r} ${r * 2} -${r} ${r * 2} 0 c${r * 0.4} -${r * 1.3} ${r * 2.2} -${r * 0.6} ${r * 1.4} ${r * 0.6} c${r * 0.8} ${r * 0.9} -${r * 0.4} ${r * 1.6} -${r * 1.4} ${r * 0.9} c-${r * 0.8} ${r * 0.8} -${r * 2.4} ${r * 0.4} -${r * 2} -${r * 1.5} z`}
      fill="var(--surface-2)"
      stroke={INK}
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  );
}

const CARDBOARD = "#d9a35b";
const CAP = "#3d6fd1";

/** Alex, the mechanic: waits by the car, wonders, then cheers. */
function Mechanic({ state, runner }: { state: CarState; runner: RunnerPose }) {
  const cheering = state === "restored";
  const wondering = state === "down" && runner === "away";
  return (
    <g transform="translate(392 0)">
      <circle cx={0} cy={112} r={9} {...line} fill="var(--surface)" strokeWidth={3} />
      <path
        d="M-10 108 C-7 99 7 99 10 108 L17 109 Z"
        fill={CAP}
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path d="M0 121 L0 150 M0 150 L-8 176 M0 150 L8 176" {...line} strokeWidth={3} />
      {cheering ? (
        <path
          d="M0 128 L-13 108 M0 128 L13 108 M13 108 L18 96 M15 93 C17 90 22 91 21 95"
          {...line}
          strokeWidth={3}
        />
      ) : (
        <path
          d="M0 128 L-12 142 M0 128 L-14 132 M-14 132 L-24 124 M-27 121 C-29 118 -24 116 -22 119"
          {...line}
          strokeWidth={3}
        />
      )}
      {wondering && (
        <text x={10} y={98} className="font-hand" fontSize={28} fontWeight={700} fill={INK}>
          ?
        </text>
      )}
    </g>
  );
}

/** Jonas, the parts runner: sprints in with the box, then celebrates. */
function Runner({ pose, cheering }: { pose: RunnerPose; cheering: boolean }) {
  return (
    <g
      data-runner={pose}
      className={cn(pose === "running" && "transition-transform duration-[2600ms] ease-linear")}
      style={{
        transform: pose === "away" ? "translateX(-70px)" : "translateX(350px)",
        opacity: pose === "away" ? 0 : 1,
      }}
    >
      <circle cx={4} cy={114} r={8} {...line} fill="var(--surface)" strokeWidth={3} />
      <path d="M2 122 L-3 150" {...line} strokeWidth={3} />
      {pose === "running" ? (
        <>
          <path
            {...line}
            className="leg-a sketch-line"
            d="M-3 150 L-14 166 L-22 164 M-3 150 L8 162 L6 178"
            strokeWidth={3}
          />
          <path
            {...line}
            className="leg-b sketch-line"
            d="M-3 150 L4 164 L-2 178 M-3 150 L-16 160 L-24 154"
            strokeWidth={3}
          />
          <path d="M-6 172 L-20 172 M-10 180 L-26 180" {...line} strokeWidth={2} />
        </>
      ) : (
        <path d="M-3 150 L-9 178 M-3 150 L4 178" {...line} strokeWidth={3} />
      )}
      {cheering ? (
        <path d="M0 128 L-12 108 M0 128 L12 108" {...line} strokeWidth={3} />
      ) : (
        <>
          <path d="M0 128 L14 132" {...line} strokeWidth={3} />
          <rect
            x={12}
            y={118}
            width={18}
            height={15}
            rx={2}
            fill={CARDBOARD}
            stroke={INK}
            strokeWidth={2.5}
          />
          <path d="M21 118 L21 133" stroke={INK} strokeWidth={1.5} />
        </>
      )}
    </g>
  );
}

/**
 * A little hand-drawn car standing in for the line: it rolls while the line runs, breaks
 * down when the visitor stops it, and drives off once the part is installed. Decorative:
 * the state is also in the status pill and the caption.
 */
export function SketchCar({ state, runner }: { state: CarState; runner: RunnerPose }) {
  const id = useId().replace(/:/g, "");
  const down = state === "down";

  return (
    <figure className="flex flex-col items-center gap-1" data-car-state={state}>
      <svg viewBox="-10 60 440 135" aria-hidden className="w-full max-w-lg overflow-visible">
        <defs>
          <filter id={`${id}-wobble`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} />
            <feDisplacementMap in="SourceGraphic" scale={3.5} />
          </filter>
          <pattern
            id={`${id}-hatch`}
            width={7}
            height={7}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-35)"
          >
            <line x1={0} y1={0} x2={0} y2={7} stroke="#9e2219" strokeWidth={2} opacity={0.35} />
          </pattern>
        </defs>

        <g filter={`url(#${id}-wobble)`}>
          {/* Road */}
          <path d="M-4 176 C70 171 130 180 196 175 S330 171 424 176" {...line} strokeWidth={3} />

          {/* Speed lines while it rolls */}
          <g className={cn("transition-opacity duration-500", down && "opacity-0")}>
            <path d="M6 112 L34 112 M14 128 L36 128 M2 144 L28 144" {...line} strokeWidth={3} />
          </g>

          <g className={cn("sketch-car", state === "restored" && "sketch-car-hop")}>
            <g
              className="transition-transform duration-700 ease-out"
              style={{
                transformOrigin: "262px 150px",
                transform: down ? "rotate(-6deg)" : "rotate(0deg)",
              }}
            >
              {/* Crayon fill, nudged off the outline like a quick sketch */}
              <path d={BODY_FILL} transform="translate(5 3)" fill={RED} />
              <path d={BODY_FILL} transform="translate(5 3)" fill={`url(#${id}-hatch)`} />
              <path d={BODY} {...line} />

              {/* Windows */}
              <path
                d="M104 104 C112 84 134 72 172 70 L176 104 Z"
                transform="translate(3 2)"
                fill={GLASS}
              />
              <path d="M104 104 C112 84 134 72 172 70 L176 104 Z" {...line} strokeWidth={3} />
              <path
                d="M190 70 C224 72 246 86 258 104 L192 104 Z"
                transform="translate(3 2)"
                fill={GLASS}
              />
              <path d="M190 70 C224 72 246 86 258 104 L192 104 Z" {...line} strokeWidth={3} />

              {/* Door, handle, lamp, bumper */}
              <path d="M184 106 L182 146" {...line} strokeWidth={2.5} />
              <path d="M196 116 L212 116" {...line} strokeWidth={3} />
              <circle cx={300} cy={122} r={7} fill="#ffd84d" stroke={INK} strokeWidth={2.5} />
              <path d="M290 140 L318 140" {...line} strokeWidth={4} />

              <Wheel cx={262} />
            </g>
            <Wheel cx={112} loose={down} />
          </g>

          {/* Breakdown: the back wheel rolls off and smoke comes out of the bonnet */}
          <g className={cn("transition-opacity duration-300", down ? "opacity-100" : "opacity-0")}>
            <Puff x={278} y={86} r={9} delay={0} />
            <Puff x={292} y={70} r={12} delay={0.6} />
            <Puff x={304} y={52} r={8} delay={1.2} />
            <path
              d="M58 160 L44 150 M62 166 L40 166 M70 170 L58 182"
              {...line}
              stroke="var(--accent)"
              strokeWidth={3}
            />
          </g>

          <Mechanic state={state} runner={runner} />
          <Runner pose={runner} cheering={state === "restored"} />
        </g>
      </svg>
      <figcaption
        className={cn(
          "text-center font-hand text-3xl font-bold text-pretty sm:text-4xl",
          down && "text-danger",
        )}
      >
        {caption(state, runner)}
      </figcaption>
    </figure>
  );
}
