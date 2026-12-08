import { ArrowRight, ClipboardList, HardHat, MonitorSmartphone, Wrench } from "lucide-react";
import Link from "next/link";
import { SimulateSwitch } from "@/components/shell/demo-controls";
import { Card } from "@/components/ui/card";

const ROLES = [
  {
    href: "/parts",
    icon: Wrench,
    title: "Technician",
    body: "A machine on Line 1 just stopped. Find the part, say where it's needed and how urgent it is, and follow it until it arrives.",
    cta: "Request a part",
  },
  {
    href: "/dispatch",
    icon: ClipboardList,
    title: "Dispatcher",
    body: "Every open request on one board, with stopped machines on top. Approve, assign a runner or an expert, and keep the line moving.",
    cta: "Open the board",
  },
  {
    href: "/expert",
    icon: HardHat,
    title: "Field expert",
    body: "Take jobs that need a specialist, then report each step so everyone sees where the part is.",
    cta: "See my jobs",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 py-4 md:py-10">
      <section className="flex flex-col gap-4">
        <p className="text-sm font-medium tracking-wide text-muted uppercase">
          Shopfloor spare parts
        </p>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance md:text-5xl">
          Get the right part to a stopped machine, fast.
        </h1>
        <p className="max-w-2xl text-lg text-pretty text-muted">
          Partrunner connects the technician at the machine, the dispatcher at the parts crib and
          the field expert who installs it. Pick a role to try it. There is no login, and your data
          stays in this browser.
        </p>
      </section>

      <ul className="grid gap-4 md:grid-cols-3">
        {ROLES.map(({ href, icon: Icon, title, body, cta }) => (
          <li key={href}>
            <Card className="group relative flex h-full flex-col gap-3 p-5 transition-colors hover:border-line-strong">
              <span className="grid size-10 place-items-center rounded-lg bg-surface-2 ring-1 ring-line">
                <Icon aria-hidden className="size-5" />
              </span>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="flex-1 text-sm text-muted">{body}</p>
              <Link
                href={href}
                className="inline-flex items-center gap-1 text-sm font-medium after:absolute after:inset-0 after:rounded-xl"
              >
                {cta}
                <ArrowRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </Card>
          </li>
        ))}
      </ul>

      <Card className="flex flex-col gap-4 bg-surface-2 p-5 md:flex-row md:items-center">
        <MonitorSmartphone aria-hidden className="size-6 shrink-0 text-muted" />
        <p className="flex-1 text-sm">
          <strong className="font-semibold">Try it in two tabs.</strong> Open the dispatcher here
          and the technician in another tab, or on your phone at the same address in the same
          browser profile. Changes show up in both within a second. Switch on simulated activity to
          watch the board fill up by itself.
        </p>
        <SimulateSwitch />
      </Card>
    </div>
  );
}
