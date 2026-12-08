"use client";

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useOnceVisible } from "./motion";

/** SVG filter that makes icon outlines look hand-drawn. Render once per page. */
export function HandFilters() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      <filter id="hand-wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={3} />
        <feDisplacementMap in="SourceGraphic" scale={1.6} />
      </filter>
    </svg>
  );
}

const SHAPES = {
  underline: {
    viewBox: "0 0 200 20",
    d: ["M4 13 C40 7 90 6 196 9", "M18 17 C70 13 120 13 170 15"],
  },
  arrowRight: {
    viewBox: "0 0 120 60",
    d: ["M6 14 C30 52 70 54 108 36", "M92 26 L110 35 L96 50"],
  },
  arrowDown: { viewBox: "0 0 60 90", d: ["M22 4 C6 30 18 62 34 82", "M20 70 L34 84 L44 66"] },
  arrowStep: { viewBox: "0 0 80 30", d: ["M4 18 C24 10 50 10 72 15", "M62 8 L74 15 L63 23"] },
  loop: {
    viewBox: "0 0 220 80",
    d: ["M120 8 C60 2 8 18 8 42 C8 68 80 76 150 70 C204 64 216 40 200 24 C184 8 140 6 96 12"],
  },
} as const;

export type DoodleShape = keyof typeof SHAPES;

/**
 * A decorative pen stroke (underline, arrow, loop) that draws itself in when it scrolls
 * into view. Without JS, or with reduced motion, it is simply there.
 */
export function Doodle({
  shape,
  className,
  delay = 0,
  strokeWidth = 3,
}: {
  shape: DoodleShape;
  className?: string;
  delay?: number;
  strokeWidth?: number;
}) {
  const [drawn, setDrawn] = useState(false);
  const ref = useOnceVisible<SVGSVGElement>(() => setDrawn(true));
  const { viewBox, d } = SHAPES[shape];
  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox={viewBox}
      fill="none"
      preserveAspectRatio={shape === "underline" ? "none" : "xMidYMid meet"}
      data-drawn={drawn ? "" : undefined}
      className={cn("doodle overflow-visible", className)}
      style={{ "--draw-delay": `${delay}ms` } as CSSProperties}
    >
      {d.map((path) => (
        <path
          key={path}
          d={path}
          pathLength={1}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
