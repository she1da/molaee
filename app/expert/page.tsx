import type { Metadata } from "next";
import { ExpertJobs } from "@/features/expert/expert-jobs";

export const metadata: Metadata = { title: "Field expert" };

export default function ExpertPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Field expert</h1>
        <p className="text-muted">
          Jobs that need a specialist to install the part. Report each step as you go.
        </p>
      </div>
      <ExpertJobs />
    </div>
  );
}
