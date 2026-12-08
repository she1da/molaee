import type { Metadata } from "next";
import { RunnerRuns } from "@/features/runner/runner-runs";

export const metadata: Metadata = { title: "Parts runner" };

export default function RunnerPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Parts runner</h1>
        <p className="text-muted">
          Collect parts from the parts desk and bring them to the mechanic who asked.
        </p>
      </div>
      <RunnerRuns />
    </div>
  );
}
