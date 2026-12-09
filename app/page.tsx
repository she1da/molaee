import {
  Accessibility,
  ArrowRight,
  ClipboardList,
  Gauge,
  HardHat,
  ListChecks,
  MonitorSmartphone,
  Package,
  RadioTower,
  Table2,
  Undo2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SimulateSwitch } from "@/components/shell/demo-controls";
import { AUTHOR } from "@/features/home/author";
import { Doodle, HandFilters } from "@/features/home/doodles";
import { FIGURES } from "@/features/home/figures";
import { handFont } from "@/features/home/hand-font";
import { LifecycleStrip } from "@/features/home/lifecycle-strip";
import { LiveOpenCount } from "@/features/home/live-open-count";
import { CountUp } from "@/features/home/motion";
import { StopTheLine } from "@/features/home/stop-the-line";
import { cn } from "@/lib/utils";

const STATS: { value: ReactNode; label: string; detail: string }[] = [
  {
    value: <CountUp value={FIGURES.parts} />,
    label: "spare parts",
    detail: `in ${FIGURES.categories} categories, with live stock`,
  },
  {
    value: <CountUp value={FIGURES.stations} />,
    label: "stations",
    detail: `across ${FIGURES.lines} production lines`,
  },
  {
    value: <CountUp value={FIGURES.runnerMinutes} suffix=" min" />,
    label: "by runner",
    detail: `about ${FIGURES.expertMinutes} min when an expert fits it`,
  },
  {
    value: <LiveOpenCount />,
    label: "open requests",
    detail: "in this browser right now, live",
  },
];

const ROLES = [
  {
    href: "/parts",
    icon: Wrench,
    title: "Mechanic",
    note: `${FIGURES.requestSteps} quick steps`,
    body: "A machine on the line just stopped. Find the part, say where you are and how urgent it is, then follow it until it arrives.",
    cta: "Request a part",
  },
  {
    href: "/dispatch",
    icon: ClipboardList,
    title: "Parts desk",
    note: `${FIGURES.statuses} statuses`,
    body: "Every open request on one board, stopped machines on top. Approve, pick it from the shelf and send a runner or an expert.",
    cta: "Open the board",
  },
  {
    href: "/runner",
    icon: Package,
    title: "Parts runner",
    note: "collect, run, hand over",
    body: "See what's ready to collect at the parts desk, take it, and mark it delivered when it's in the mechanic's hands.",
    cta: "See my runs",
  },
  {
    href: "/expert",
    icon: HardHat,
    title: "Field expert",
    note: `${FIGURES.expertStages} job stages`,
    body: `${FIGURES.expertParts} parts need a specialist to fit them. Take those jobs and report each stage as you go.`,
    cta: "See my jobs",
  },
];

const FEATURES: { icon: LucideIcon; title: string; body: string; tint: string }[] = [
  {
    icon: Gauge,
    title: "Stopped machines first",
    body: "The board sorts by impact: machine-down requests rise to the top, oldest first, so nobody has to scan for them.",
    tint: "bg-(--st-requested-bg)",
  },
  {
    icon: ListChecks,
    title: "A form you can't get wrong",
    body: `${FIGURES.requestSteps} short steps, each checked as you go: stock, station and quantity are right before you can send.`,
    tint: "bg-(--st-approved-bg)",
  },
  {
    icon: RadioTower,
    title: "Live across tabs",
    body: "Changes reach every open tab in under a second, and never overwrite an update that's still saving.",
    tint: "bg-(--st-picking-bg)",
  },
  {
    icon: Undo2,
    title: "Instant, and honest about it",
    body: "Actions apply at once and roll back with a clear message if the server refuses, which the demo makes it do sometimes.",
    tint: "bg-(--st-in_transit-bg)",
  },
  {
    icon: Table2,
    title: "A real data grid",
    body: "Sort, filter and search the parts desk board by keyboard. On a phone it turns into cards, not a scroll trap.",
    tint: "bg-(--st-delivered-bg)",
  },
  {
    icon: Accessibility,
    title: "Accessible by default",
    body: "Checked with axe in light and dark themes. Full keyboard support, visible focus, and motion only when you ask for it.",
    tint: "bg-surface",
  },
];

const TILT = ["-rotate-1", "rotate-1", "-rotate-[0.6deg]", "rotate-[0.8deg]"];

function SectionHeading({ note, title }: { note: string; title: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="font-hand text-2xl font-bold text-muted">{note}</p>
      <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className={cn(handFont.variable, "paper -mx-4 -my-6 px-4 py-6 md:-my-8 md:py-8")}>
      <HandFilters />
      <div className="mx-auto flex max-w-6xl flex-col gap-20 py-4 md:gap-28 md:py-10">
        {/* Hero */}
        <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="flex flex-col gap-6 lg:self-start lg:pt-6">
            <p className="font-hand text-2xl font-bold text-muted">Spare parts for a car plant</p>
            <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
              Get the right part to a stopped machine,{" "}
              <span className="relative inline-block">
                fast.
                <Doodle
                  shape="underline"
                  strokeWidth={5}
                  className="absolute -bottom-3 left-0 h-4 w-full text-accent"
                />
              </span>
            </h1>
            <p className="max-w-xl text-lg/relaxed text-pretty text-muted">
              Partrunner connects the mechanic at the machine, the parts desk, the runner who brings
              the part and the expert who fits the tricky ones. There is no login, and your data
              stays in this browser.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/parts"
                className="sketch-box inline-flex h-12 items-center gap-2 bg-primary px-5 text-base font-semibold text-primary-ink transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
              >
                Request a part
                <ArrowRight aria-hidden className="size-5" />
              </Link>
              <Link
                href="/dispatch"
                className="sketch-box-alt inline-flex h-12 items-center bg-surface px-5 text-base font-semibold transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
              >
                Open the board
              </Link>
            </div>
            <p className="text-base text-muted">
              Designed and built by{" "}
              <a
                href={AUTHOR.github}
                className="font-medium text-ink underline decoration-2 underline-offset-4"
              >
                {AUTHOR.name}
              </a>
              .
            </p>
            <p className="hidden items-center gap-2 font-hand text-3xl font-bold text-danger lg:flex">
              Go on, press the big red button
              <Doodle shape="arrowRight" className="h-12 w-24 translate-y-4" />
            </p>
            <p className="flex items-center gap-2 font-hand text-3xl font-bold text-danger lg:hidden">
              Try it below
              <Doodle shape="arrowDown" className="h-12 w-8" />
            </p>
          </div>
          <StopTheLine />
        </section>

        {/* Figures */}
        <section aria-labelledby="figures-heading" className="flex flex-col gap-6">
          <h2 id="figures-heading" className="sr-only">
            Partrunner in numbers
          </h2>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {STATS.map(({ value, label, detail }, i) => (
              <div
                key={label}
                className={cn(
                  i % 2 ? "sketch-box-alt" : "sketch-box",
                  "flex flex-col gap-1 bg-surface p-5 md:p-6",
                )}
              >
                <dt className="order-2 text-base font-semibold">{label}</dt>
                <dd className="order-1 font-hand text-6xl leading-none font-bold md:text-7xl">
                  {value}
                </dd>
                <dd className="order-3 text-sm text-muted">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Roles */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            note={`${ROLES.length} people, one request`}
            title="Pick a role to try it."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map(({ href, icon: Icon, title, note, body, cta }, i) => (
              <li key={href}>
                <div
                  className={cn(
                    i % 2 ? "sketch-box-alt" : "sketch-box",
                    "group relative flex h-full flex-col gap-3 bg-surface p-5 transition-transform hover:-translate-y-1 motion-reduce:hover:translate-y-0",
                  )}
                >
                  <span className="sketch-circle grid size-12 place-items-center bg-surface-2">
                    <Icon aria-hidden className="wobble size-6" />
                  </span>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="font-hand text-xl font-bold text-muted">{note}</p>
                  <p className="flex-1 text-base text-muted">{body}</p>
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1 text-base font-semibold underline decoration-2 underline-offset-4 after:absolute after:inset-0"
                  >
                    {cta}
                    <ArrowRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Lifecycle */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            note="every request, the same path"
            title="Five steps from stop to running."
          />
          <div className="sketch-box bg-surface p-6 md:p-8">
            <LifecycleStrip />
          </div>
        </section>

        {/* Features */}
        <section className="flex flex-col gap-8">
          <SectionHeading
            note="what's inside"
            title="Built for people who can't stop to learn software."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body, tint }, i) => (
              <li
                key={title}
                className={cn(
                  i % 2 ? "sketch-box-alt" : "sketch-box",
                  TILT[i % TILT.length],
                  tint,
                  "flex flex-col gap-3 p-5 transition-transform hover:rotate-0",
                )}
              >
                <Icon aria-hidden className="wobble size-7" />
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="text-base">{body}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Two tabs */}
        <div className="sketch-box-alt flex flex-col gap-4 bg-surface p-5 md:flex-row md:items-center md:p-6">
          <MonitorSmartphone aria-hidden className="wobble size-8 shrink-0" />
          <p className="flex-1 text-base">
            <strong className="font-semibold">Try it in two tabs.</strong> Open the parts desk here
            and the mechanic in a second tab or window of this browser. Changes show up in both
            within a second. Switch on simulated activity to watch the board fill up by itself.
          </p>
          <SimulateSwitch />
        </div>

        {/* Signature */}
        <footer className="flex flex-col items-center gap-3 pt-6 text-center">
          <p className="font-hand text-4xl font-bold text-balance md:text-5xl">{AUTHOR.credo}</p>
          <Doodle shape="underline" strokeWidth={4} className="h-4 w-48 text-accent" />
          <p className="text-base text-muted">
            {AUTHOR.name} ·{" "}
            <a
              href={AUTHOR.github}
              className="font-medium text-ink underline decoration-2 underline-offset-4"
            >
              GitHub
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
