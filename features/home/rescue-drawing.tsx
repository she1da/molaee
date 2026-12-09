import { useId } from "react";
import type { SceneId } from "./incident";

/**
 * The homepage story as one hand-drawn picture: a car on Line 3 breaks down, Alex the
 * mechanic taps one request, a jet flies the part over, Lena the field expert parachutes in,
 * they fix it together and the car drives off. `scene` picks what shows; the motion inside
 * each scene is CSS in globals.css (search for "rescue story"). Purely decorative.
 */

const INK = "var(--ink)";
const RED = "#e2483a";
const GLASS = "#cfe9f5";
const HAT = "#f5c430";
const CAP = "#3d6fd1";
const CARDBOARD = "#d9a35b";
const SKIN = "var(--surface)";

/** Wobbly ink lines. */
const line = {
  fill: "none",
  stroke: INK,
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const BODY =
  "M48 146 C44 124 58 108 86 104 C100 74 136 56 188 58 C238 60 262 84 278 104 C304 108 316 124 314 146 C300 150 290 150 284 148 M232 148 L144 148 M90 148 C70 150 54 150 48 146";
const BODY_FILL =
  "M48 146 C44 124 58 108 86 104 C100 74 136 56 188 58 C238 60 262 84 278 104 C304 108 316 124 314 146 Z";

/** Scenes a piece of the drawing appears in; CSS shows it only then. */
const show = (...scenes: (SceneId | "done")[]) => ({ "data-show": scenes.join(" ") });

function Wheel({ cx, loose = false }: { cx: number; loose?: boolean }) {
  return (
    <g className={loose ? "rs-loose" : undefined} style={{ transformOrigin: `${cx}px 150px` }}>
      <g className="rs-spin" style={{ transformOrigin: `${cx}px 150px` }}>
        <circle cx={cx} cy={150} r={23} fill="#2b302f" />
        <circle cx={cx} cy={150} r={23} {...line} strokeWidth={3.5} />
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

function Car({ hatch }: { hatch: string }) {
  return (
    <g className="rs-car">
      {/* Speed lines, while it drives */}
      <path className="rs-speed" d="M6 112 L34 112 M14 128 L36 128 M2 144 L28 144" {...line} />

      <g className="rs-tilt" style={{ transformOrigin: "262px 150px" }}>
        <path d={BODY_FILL} transform="translate(5 3)" fill={RED} />
        <path d={BODY_FILL} transform="translate(5 3)" fill={`url(#${hatch})`} />
        <path d={BODY} {...line} strokeWidth={3.5} />
        <path
          d="M104 104 C112 84 134 72 172 70 L176 104 Z"
          transform="translate(3 2)"
          fill={GLASS}
        />
        <path d="M104 104 C112 84 134 72 172 70 L176 104 Z" {...line} />
        <path
          d="M190 70 C224 72 246 86 258 104 L192 104 Z"
          transform="translate(3 2)"
          fill={GLASS}
        />
        <path d="M190 70 C224 72 246 86 258 104 L192 104 Z" {...line} />
        <path d="M184 106 L182 146" {...line} strokeWidth={2.5} />
        <path d="M196 116 L212 116" {...line} />
        <circle cx={300} cy={122} r={7} fill="#ffd84d" stroke={INK} strokeWidth={2.5} />
        <path d="M290 140 L318 140" {...line} strokeWidth={4} />
        <Wheel cx={262} />
      </g>
      <Wheel cx={112} loose />

      {/* Broken: smoke from the bonnet and a scrape where the wheel came off */}
      <g className="rs-smoke">
        <Puff x={278} y={86} r={9} delay={0} />
        <Puff x={292} y={70} r={12} delay={0.6} />
        <Puff x={304} y={52} r={8} delay={1.2} />
        <path
          d="M58 160 L44 150 M62 166 L40 166 M70 170 L58 182"
          {...line}
          stroke="var(--accent)"
        />
      </g>

      {/* Being fixed: wrench sparks at the bonnet */}
      <path
        {...show("install")}
        className="rs-sparks"
        d="M296 88 L296 74 M304 92 L314 82 M288 92 L278 82 M308 102 L320 102 M300 84 L306 72"
        {...line}
        stroke="var(--accent)"
        strokeWidth={3.5}
      />
    </g>
  );
}

function Jet() {
  return (
    <g {...show("jet")}>
      <g className="rs-jet">
        {/* Contrail */}
        <path d="M96 0 L150 -2 M100 8 L170 7" {...line} strokeWidth={2} opacity={0.5} />
        {/* Body, nose to the left */}
        <path
          d="M0 4 C4 -6 20 -10 40 -10 L84 -10 L96 -26 L104 -26 L100 -8 C104 -6 104 10 98 12 L30 14 C12 14 2 12 0 4 Z"
          fill="#dfe5ea"
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path d="M44 2 L66 26 L76 26 L64 2" fill="#b9c3cc" stroke={INK} strokeWidth={2.5} />
        <path d="M14 -2 C18 -6 24 -6 28 -4" {...line} stroke={CAP} strokeWidth={3} />
        <circle cx={40} cy={-2} r={2} fill={INK} />
        <circle cx={50} cy={-2} r={2} fill={INK} />
        <circle cx={60} cy={-2} r={2} fill={INK} />
      </g>
    </g>
  );
}

/** Lena, the field expert: falls from the jet, floats down, fixes the car, cheers. */
function Expert() {
  return (
    <g transform="translate(352 0)">
      <g className="rs-expert">
        <g
          {...show("jet", "parachute")}
          className="rs-chute"
          style={{ transformOrigin: "0px 122px" }}
        >
          <path d="M-28 76 L-4 124 M28 76 L4 124 M0 76 L0 104" {...line} strokeWidth={1.5} />
          <path
            d="M-32 76 C-30 46 30 46 32 76 C22 70 12 70 0 76 C-12 70 -22 70 -32 76 Z"
            fill={RED}
            stroke={INK}
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M-12 52 C-10 60 -8 66 -6 72 M12 52 C10 60 8 66 6 72"
            {...line}
            strokeWidth={1.5}
          />
        </g>

        <circle cx={0} cy={112} r={9} {...line} fill={SKIN} />
        {/* Hard hat */}
        <path
          d="M-11 109 C-10 98 10 98 11 109 L14 110 L-14 110 Z"
          fill={HAT}
          stroke={INK}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path d="M0 121 L0 150 M0 150 L-8 176 M0 150 L8 176" {...line} />

        {/* Holding the part on the way down */}
        <g {...show("jet", "parachute")}>
          <path d="M0 128 L-8 112 M0 128 L14 134" {...line} />
          <rect
            x={12}
            y={126}
            width={18}
            height={15}
            rx={2}
            fill={CARDBOARD}
            stroke={INK}
            strokeWidth={2.5}
          />
          <path d="M21 126 L21 141" stroke={INK} strokeWidth={1.5} />
        </g>
        {/* Working on the car, the empty box at her feet */}
        <g {...show("install")}>
          <path d="M0 128 L-20 124 M-20 124 L-30 116 M0 130 L-14 140" {...line} />
          <rect
            x={10}
            y={162}
            width={18}
            height={14}
            rx={2}
            fill={CARDBOARD}
            stroke={INK}
            strokeWidth={2.5}
          />
        </g>
        {/* Done */}
        <path
          {...show("driveoff", "rollin", "done")}
          d="M0 128 L-12 108 M0 128 L12 108"
          {...line}
        />
      </g>
    </g>
  );
}

/** Alex, the mechanic. */
function Mechanic() {
  return (
    <g transform="translate(404 0)">
      <circle cx={0} cy={112} r={9} {...line} fill={SKIN} />
      <path
        d="M-10 108 C-7 99 7 99 10 108 L17 109 Z"
        fill={CAP}
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path d="M0 121 L0 150 M0 150 L-8 176 M0 150 L8 176" {...line} />

      {/* Puzzled */}
      <g {...show("breakdown")}>
        <path d="M0 128 L12 140 M0 128 L-12 118 M-12 118 L-8 106" {...line} />
        <text x={12} y={98} className="font-hand" fontSize={28} fontWeight={700} fill={INK}>
          ?
        </text>
      </g>
      {/* One request on the tablet */}
      <g {...show("request")}>
        <path d="M0 128 L-14 132 M0 128 L-10 140" {...line} />
        <rect
          x={-26}
          y={124}
          width={14}
          height={18}
          rx={2}
          fill={GLASS}
          stroke={INK}
          strokeWidth={2.5}
        />
      </g>
      {/* Waiting, then helping */}
      <path {...show("jet", "parachute")} d="M0 128 L-10 146 M0 128 L10 146" {...line} />
      <path {...show("install")} d="M0 128 L-18 132 M0 128 L-12 142" {...line} />
      {/* Cheering, or ready for the next car */}
      <path {...show("driveoff", "done")} d="M0 128 L-13 108 M0 128 L13 108" {...line} />
      <path {...show("rollin")} d="M0 128 L-8 148 M0 128 L8 148" {...line} />
    </g>
  );
}

export function RescueDrawing({ scene, paused }: { scene: SceneId | "done"; paused: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="-10 -70 440 265"
      aria-hidden
      data-scene={scene}
      data-paused={paused || undefined}
      className="rescue w-full max-w-lg overflow-visible"
    >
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
        {/* Sky */}
        <path
          d="M30 -6 c0 -10 16 -10 18 -2 c4 -8 18 -6 16 4 c6 0 6 8 0 8 l-30 0 c-8 0 -8 -10 -4 -10 z"
          {...line}
          strokeWidth={2}
          opacity={0.6}
        />
        <path
          d="M250 22 c0 -8 12 -8 14 -2 c3 -6 14 -5 12 3 c5 0 5 6 0 6 l-23 0 c-6 0 -6 -7 -3 -7 z"
          {...line}
          strokeWidth={2}
          opacity={0.6}
        />
        {/* Road */}
        <path d="M-4 176 C70 171 130 180 196 175 S330 171 424 176" {...line} />

        <Jet />
        <Mechanic />
        <Expert />
        {/* The car passes in front of the people as it drives off */}
        <Car hatch={`${id}-hatch`} />
        {/* Alex's request, drawn over the smoke so it stays readable */}
        <g transform="translate(404 0)" {...show("request")}>
          <g className="rs-bubble" style={{ transformOrigin: "-20px 74px" }}>
            <path
              d="M-160 28 C-160 18 -150 14 -140 14 L-24 14 C-14 14 -8 20 -8 28 L-8 46 C-8 54 -14 58 -24 58 L-30 58 L-16 92 L-46 58 L-140 58 C-152 58 -160 54 -160 46 Z"
              fill="var(--surface)"
              stroke={INK}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <text
              x={-84}
              y={42}
              textAnchor="middle"
              className="font-hand"
              fontSize={17}
              fontWeight={700}
              fill={INK}
            >
              Servo drive, please!
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}
