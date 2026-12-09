"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { StepNumber } from "./role-intro";
import { ROLES, type RoleInfo } from "./roles";

function RoleLink({ role, active }: { role: RoleInfo; active: boolean }) {
  return (
    <Link
      href={role.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-ink sm:px-3 glove:h-12",
        active && "bg-surface text-ink shadow-sm ring-1 ring-line",
      )}
    >
      {role.label} <span className="hidden font-normal text-muted xl:inline">{role.verb}</span>
    </Link>
  );
}

function Arrow() {
  return (
    <li aria-hidden className="text-muted">
      <ChevronRight className="size-4" />
    </li>
  );
}

/**
 * The roles as the steps a request takes: 1 the mechanic asks, 2 the parts desk approves,
 * 3 a runner delivers or a field expert installs. Step 3 is one step with two people on it.
 */
function RoleSteps({ activeHref }: { activeHref?: string }) {
  const [mechanic, desk, ...deliverers] = ROLES;
  const step = (role: RoleInfo) => (
    <li className="flex items-center gap-1 sm:gap-1.5">
      <StepNumber step={role.step} />
      <RoleLink role={role} active={role.href === activeHref} />
    </li>
  );
  return (
    <ol className="flex w-full flex-wrap items-center gap-1 rounded-xl bg-surface-2 p-1 pl-2 ring-1 ring-line ring-inset md:w-auto">
      {step(mechanic!)}
      <Arrow />
      {step(desk!)}
      <Arrow />
      <li className="flex items-center gap-1 sm:gap-1.5">
        <StepNumber step={3} />
        <ul className="flex items-center gap-0.5">
          {deliverers.map((role, i) => (
            <li key={role.key} className="flex items-center gap-0.5">
              {i > 0 && <span className="px-0.5 text-xs text-muted">or</span>}
              <RoleLink role={role} active={role.href === activeHref} />
            </li>
          ))}
        </ul>
      </li>
    </ol>
  );
}

/** Reads the URL, so it must render inside <Suspense>; `RoleNavFallback` is the static shell. */
export function RoleNav() {
  const pathname = usePathname();
  const active = ROLES.find((r) => r.match.some((m) => pathname.startsWith(m)));
  return (
    <nav aria-label="Role">
      <RoleSteps activeHref={active?.href} />
    </nav>
  );
}

export function RoleNavFallback() {
  return (
    <nav aria-label="Role">
      <RoleSteps />
    </nav>
  );
}
