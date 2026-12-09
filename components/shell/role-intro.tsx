import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { FLOW_LENGTH, getRole, type RoleKey } from "./roles";

/** The numbered circle used for a role's place in the flow, here and in the role switcher. */
export function StepNumber({ step, className }: { step: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-ink",
        className,
      )}
    >
      {step}
    </span>
  );
}

/**
 * The same opening block on every role screen: who you are, your one job, and who gets the
 * request next. `person` is the name, or a picker built with `WorkingAs`.
 */
export function RoleIntro({ role, person }: { role: RoleKey; person: ReactNode }) {
  const info = getRole(role);
  const shared = role === "runner" || role === "expert";
  return (
    <header className="flex flex-col gap-4 border-b border-line pb-5 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-1.5">
        <p className="flex items-center gap-2 text-sm text-muted">
          <StepNumber step={info.step} />
          Step {info.step} of {FLOW_LENGTH}
          {shared && <span>· the runner or the field expert delivers</span>}
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">{info.label}</h1>
        <p className="max-w-2xl">
          <span className="font-medium">Your job: </span>
          {info.job}
        </p>
        <p className="text-sm text-muted">
          <ArrowRight aria-hidden className="mr-1.5 inline size-4 align-[-3px]" />
          Hands off to{" "}
          {info.handsOffTo.map((next, i) => (
            <span key={next.href}>
              {i > 0 && " or "}
              <Link
                href={next.href}
                className="font-medium text-ink underline underline-offset-4 hover:no-underline"
              >
                {next.label}
              </Link>
              , who {next.does}
              {i < info.handsOffTo.length - 1 ? "," : "."}
            </span>
          ))}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3 md:pt-7">{person}</div>
    </header>
  );
}

/** "Working as" with a fixed name, for roles with one person in the demo. */
export function WorkingAsName({ name }: { name: string }) {
  return (
    <>
      <span className="text-sm text-muted">Working as</span>
      <span className="font-medium">{name}</span>
    </>
  );
}
