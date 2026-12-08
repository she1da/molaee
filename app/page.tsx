import {
  Accessibility,
  ArrowRight,
  ClipboardList,
  Gauge,
  HardHat,
  ListChecks,
  MonitorSmartphone,
  RadioTower,
  Table2,
  Undo2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SimulateSwitch } from "@/components/shell/demo-controls";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FIGURES } from "@/features/home/figures";
import { AUTHOR } from "@/features/home/author";
import { LifecycleStrip } from "@/features/home/lifecycle-strip";
import { LiveOpenCount } from "@/features/home/live-open-count";
import { CountUp, Reveal } from "@/features/home/motion";
import { StopTheLine } from "@/features/home/stop-the-line";

const STATS: { value: ReactNode; label: string; detail: string }[] = [
  {
    value: <CountUp value={FIGURES.parts} />,
    label: "spare parts",
    detail: `in ${FIGURES.categories} categories, with live stock`,
  },
  {
    value: <CountUp value={FIGURES.stations} />,
    label: "machine stations",
    detail: `across ${FIGURES.lines} production lines`,
  },
  {
    value: <CountUp value={FIGURES.runnerMinutes} suffix=" min" />,
    label: "runner delivery",
    detail: `about ${FIGURES.expertMinutes} min when an expert installs it`,
  },
  {
    value: <LiveOpenCount />,
    label: "open requests",
    detail: "in this browser right now, updated live",
  },
];

const ROLES = [
  {
    href: "/parts",
    icon: Wrench,
    title: "Technician",
    figure: `${FIGURES.requestSteps} steps`,
    body: "A machine just stopped. Find the part, say where it's needed and how urgent it is, and follow it until it arrives.",
    cta: "Request a part",
  },
  {
    href: "/dispatch",
    icon: ClipboardList,
    title: "Dispatcher",
    figure: `${FIGURES.statuses} statuses`,
    body: "Every open request on one board, with stopped machines on top. Approve, assign a runner or an expert, and keep the line moving.",
    cta: "Open the board",
  },
  {
    href: "/expert",
    icon: HardHat,
    title: "Field expert",
    figure: `${FIGURES.expertStages} job stages`,
    body: `${FIGURES.expertParts} parts need a specialist to install. Take those jobs and report each stage so everyone sees where the part is.`,
    cta: "See my jobs",
  },
];

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Gauge,
    title: "Stopped machines first",
    body: "The board sorts by impact: machine-down requests rise to the top, oldest first, so nobody has to scan for them.",
  },
  {
    icon: ListChecks,
    title: "A form you can't get wrong",
    body: `${FIGURES.requestSteps} short steps with validation at each one: stock, station and quantity are checked before you can send.`,
  },
  {
    icon: RadioTower,
    title: "Live across tabs",
    body: "Changes reach every open tab in under a second, and the board never overwrites an update you're still saving.",
  },
  {
    icon: Undo2,
    title: "Instant, and honest about it",
    body: "Actions apply immediately and roll back with a clear message if the server refuses, which the demo makes it do sometimes.",
  },
  {
    icon: Table2,
    title: "A real data grid",
    body: "Sort, filter and search the dispatch table by keyboard. On a phone it turns into cards instead of a scroll trap.",
  },
  {
    icon: Accessibility,
    title: "Accessible by default",
    body: "Checked with axe in light and dark themes, full keyboard support, visible focus, and motion that respects your settings.",
  },
];

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium tracking-wide text-muted uppercase">{eyebrow}</p>
      <h2 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">{title}</h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-20 py-4 md:gap-28 md:py-12">
      <section className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
        <div className="flex flex-col gap-5">
          <p className="inline-flex w-fit items-center gap-2 rounded-full bg-surface-2 px-3 py-1 text-sm font-medium text-muted ring-1 ring-line">
            <span aria-hidden className="size-2 rounded-full bg-accent" />
            Shopfloor spare parts
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Get the right part to a stopped machine, fast.
          </h1>
          <p className="max-w-xl text-lg/relaxed text-pretty text-muted">
            Partrunner connects the technician at the machine, the dispatcher at the parts crib and
            the field expert who installs it. There is no login, and your data stays in this
            browser.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/parts">
                Request a part
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/dispatch">Open the board</Link>
            </Button>
          </div>
          <p className="text-base text-muted">
            Designed and built by{" "}
            <a
              href={AUTHOR.github}
              className="font-medium text-ink underline underline-offset-4 hover:decoration-2"
            >
              {AUTHOR.name}
            </a>
            .
          </p>
        </div>
        <StopTheLine />
      </section>

      <section aria-labelledby="figures-heading" className="flex flex-col gap-6">
        <h2 id="figures-heading" className="sr-only">
          Partrunner in numbers
        </h2>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          {STATS.map(({ value, label, detail }, i) => (
            <Reveal
              key={label}
              delay={i * 90}
              className="flex flex-col gap-1 bg-surface p-5 md:p-6"
            >
              <dt className="order-2 text-base font-medium">{label}</dt>
              <dd className="order-1 text-4xl font-semibold tracking-tight md:text-5xl">{value}</dd>
              <dd className="order-3 text-sm text-muted">{detail}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow={`${FIGURES.roles} roles, one request`}
          title="Pick a role to try it."
        />
        <ul className="grid gap-4 md:grid-cols-3">
          {ROLES.map(({ href, icon: Icon, title, figure, body, cta }, i) => (
            <Reveal as="li" key={href} delay={i * 110}>
              <Card className="group relative flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lg motion-reduce:hover:translate-y-0">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-lg bg-surface-2 ring-1 ring-line">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="font-mono text-sm text-muted">{figure}</span>
                </div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="flex-1 text-base text-muted">{body}</p>
                <Link
                  href={href}
                  className="inline-flex items-center gap-1 text-base font-medium underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-xl"
                >
                  {cta}
                  <ArrowRight
                    aria-hidden
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </Card>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="Every request, the same path"
          title="Five steps from stop to running."
        />
        <Reveal>
          <Card className="p-6 md:p-8">
            <LifecycleStrip />
          </Card>
        </Reveal>
      </section>

      <section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="What's inside"
          title="Built for people who can't stop to learn software."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, body }, i) => (
            <Reveal as="li" key={title} delay={(i % 3) * 100}>
              <div className="flex h-full flex-col gap-3 rounded-xl border border-line p-5">
                <Icon aria-hidden className="size-5 text-muted" />
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-base text-muted">{body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      <Reveal>
        <Card className="flex flex-col gap-4 bg-surface-2 p-5 md:flex-row md:items-center">
          <MonitorSmartphone aria-hidden className="size-6 shrink-0 text-muted" />
          <p className="flex-1 text-base">
            <strong className="font-semibold">Try it in two tabs.</strong> Open the dispatcher here
            and the technician in a second tab or window of this browser. Changes show up in both
            within a second. Switch on simulated activity to watch the board fill up by itself.
          </p>
          <SimulateSwitch />
        </Card>
      </Reveal>

      <footer className="flex flex-col items-center gap-2 border-t border-line pt-10 text-center">
        <p className="text-xl font-semibold tracking-tight text-balance">{AUTHOR.credo}</p>
        <p className="text-base text-muted">
          {AUTHOR.name} ·{" "}
          <a href={AUTHOR.github} className="font-medium text-ink underline underline-offset-4">
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}
