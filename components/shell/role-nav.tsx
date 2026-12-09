"use client";

import { ClipboardList, HardHat, Package, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const ROLES = [
  { href: "/parts", label: "Mechanic", icon: Wrench, match: ["/parts", "/requests"] },
  { href: "/dispatch", label: "Parts desk", icon: ClipboardList, match: ["/dispatch"] },
  { href: "/runner", label: "Runner", icon: Package, match: ["/runner"] },
  { href: "/expert", label: "Field expert", icon: HardHat, match: ["/expert"] },
] as const;

function RoleLinks({ activeHref }: { activeHref?: string }) {
  return (
    <ul className="flex w-full rounded-xl bg-surface-2 p-1 ring-1 ring-line ring-inset md:w-auto glove:max-sm:grid glove:max-sm:grid-cols-2">
      {ROLES.map(({ href, label, icon: Icon }) => {
        const active = href === activeHref;
        return (
          <li key={href} className="flex-1 md:flex-none">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center justify-center gap-2 rounded-lg px-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-ink sm:px-3 glove:h-12",
                active && "bg-surface text-ink shadow-sm ring-1 ring-line",
              )}
            >
              <Icon aria-hidden className="size-4 max-sm:hidden" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Reads the URL, so it must render inside <Suspense>; `RoleNavFallback` is the static shell. */
export function RoleNav() {
  const pathname = usePathname();
  const active = ROLES.find((r) => r.match.some((m) => pathname.startsWith(m)));
  return (
    <nav aria-label="Role">
      <RoleLinks activeHref={active?.href} />
    </nav>
  );
}

export function RoleNavFallback() {
  return (
    <nav aria-label="Role">
      <RoleLinks />
    </nav>
  );
}
