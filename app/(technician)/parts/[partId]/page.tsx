import { ArrowLeft, HardHat } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { StockBadge } from "@/features/catalog/stock-badge";
import { RequestForm } from "@/features/requests/request-form";
import { categoryLabel, getPart, PARTS } from "@/lib/catalog/data";
import { formatEuro } from "@/lib/utils";

export function generateStaticParams() {
  return PARTS.map((p) => ({ partId: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/parts/[partId]">): Promise<Metadata> {
  const { partId } = await params;
  return { title: getPart(partId)?.name ?? "Part not found" };
}

export default async function PartPage({ params }: PageProps<"/parts/[partId]">) {
  const { partId } = await params;
  const part = getPart(partId);
  if (!part) notFound();

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/parts"
        className="inline-flex items-center gap-1 self-start text-sm text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All parts
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card className="flex flex-col gap-4 p-5">
          <div>
            <p className="font-mono text-sm text-muted">{part.partNumber}</p>
            <h1 className="text-2xl font-semibold tracking-tight">{part.name}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <StockBadge stock={part.stock} />
            <Badge>{categoryLabel(part.category)}</Badge>
          </div>
          <p className="text-sm">{part.description}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted">Unit cost</dt>
            <dd className="font-medium">{formatEuro(part.unitCost)}</dd>
            <dt className="text-muted">Fits</dt>
            <dd>
              <ul>
                {part.compatibleMachines.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </dd>
          </dl>
          {part.requiresExpert && (
            <div className="flex gap-3 rounded-lg bg-accent/15 p-3 text-sm ring-1 ring-accent/50 ring-inset">
              <HardHat aria-hidden className="size-5 shrink-0" />
              <p>
                <strong className="font-semibold">Installation needs a field expert.</strong> A
                field expert brings it and installs it with you.
              </p>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <RequestForm part={part} />
        </Card>
      </div>
    </div>
  );
}
