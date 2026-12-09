"use client";

import { HardHat, PackageSearch, Search } from "lucide-react";
import Link from "next/link";
import { ToggleGroup } from "radix-ui";
import { useDeferredValue, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";
import { CATEGORIES, categoryLabel, searchParts } from "@/lib/catalog/data";
import type { Category, Part } from "@/lib/domain/schemas";
import { cn, formatEuro } from "@/lib/utils";
import { StockBadge } from "./stock-badge";

type CategoryFilter = Category | "all";

export function PartCatalog({ parts }: { parts: Part[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const deferredQuery = useDeferredValue(query);
  const results = searchParts(parts, deferredQuery, category);

  const clear = () => {
    setQuery("");
    setCategory("all");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Part name, part number or machine (e.g. Press P-200)"
            aria-label="Search parts"
            className="h-12 pl-10 text-base"
          />
        </div>
        <ToggleGroup.Root
          type="single"
          value={category}
          onValueChange={(v) => setCategory((v || "all") as CategoryFilter)}
          aria-label="Category"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
            <ToggleGroup.Item
              key={c.id}
              value={c.id}
              className={cn(
                "h-9 shrink-0 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-muted transition-colors hover:text-ink",
                "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-ink",
              )}
            >
              {c.label}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>

      <p className="text-sm text-muted" aria-live="polite">
        {results.length === parts.length
          ? `${parts.length} parts`
          : `${results.length} of ${parts.length} parts`}
      </p>

      {results.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No parts match"
          action={
            <Button variant="secondary" size="sm" onClick={clear}>
              Clear search
            </Button>
          }
        >
          Try the part number printed on the old part, or the machine name.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((part) => (
            <li key={part.id}>
              <PartCard part={part} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PartCard({ part }: { part: Part }) {
  return (
    <Link
      href={`/parts/${part.id}`}
      className="flex h-full flex-col gap-3 rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-surface-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">{part.name}</h2>
          <p className="font-mono text-xs text-muted">{part.partNumber}</p>
        </div>
        <span className="shrink-0 font-medium">{formatEuro(part.unitCost)}</span>
      </div>
      <p className="line-clamp-1 text-sm text-muted">Fits {part.compatibleMachines.join(", ")}</p>
      <div className="mt-auto flex flex-wrap gap-2">
        <StockBadge stock={part.stock} />
        <Badge>{categoryLabel(part.category)}</Badge>
        {part.requiresExpert && (
          <Badge tone="accent">
            <HardHat aria-hidden />
            Needs field expert
          </Badge>
        )}
      </div>
    </Link>
  );
}
