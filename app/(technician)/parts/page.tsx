import type { Metadata } from "next";
import { PartCatalog } from "@/features/catalog/part-catalog";
import { PARTS } from "@/lib/catalog/data";

export const metadata: Metadata = { title: "Find a part" };

export default function PartsPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Which part do you need?</h1>
        <p className="text-muted">
          Search by what&apos;s printed on the old part, or by the machine it came from.
        </p>
      </div>
      <PartCatalog parts={PARTS} />
    </div>
  );
}
