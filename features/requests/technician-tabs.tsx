"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CURRENT_TECHNICIAN } from "@/lib/catalog/data";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/parts", label: "Find a part" },
  { href: "/requests", label: "My requests" },
];

function Tabs({ activeHref }: { activeHref?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line">
      <nav aria-label="Technician">
        <ul className="-mb-px flex gap-6">
          {TABS.map((tab) => {
            const active = tab.href === activeHref;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-block border-b-2 border-transparent pb-2.5 text-sm font-medium text-muted hover:text-ink",
                    active && "border-accent text-ink",
                  )}
                >
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <p className="pb-2.5 text-sm text-muted">Signed in as {CURRENT_TECHNICIAN.name}</p>
    </div>
  );
}

export function TechnicianTabs() {
  const pathname = usePathname();
  return <Tabs activeHref={TABS.find((t) => pathname.startsWith(t.href))?.href} />;
}

export function TechnicianTabsFallback() {
  return <Tabs />;
}
