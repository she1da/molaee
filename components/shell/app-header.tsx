import Link from "next/link";
import { Suspense } from "react";
import { ResetDemoButton } from "./demo-controls";
import { GloveModeToggle } from "./glove-mode";
import { RoleNav, RoleNavFallback } from "./role-nav";
import { ThemeToggle } from "./theme";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md font-semibold tracking-tight">
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-md bg-accent text-accent-ink"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <path d="M2 3h8l4 5-4 5H2l4-5z" />
        </svg>
      </span>
      Partrunner
    </Link>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Logo />
        <div className="order-last w-full md:order-none md:w-auto">
          <Suspense fallback={<RoleNavFallback />}>
            <RoleNav />
          </Suspense>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <GloveModeToggle />
          <ThemeToggle />
          <ResetDemoButton />
        </div>
      </div>
    </header>
  );
}
