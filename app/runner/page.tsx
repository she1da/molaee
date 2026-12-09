import type { Metadata } from "next";
import { RoleIntro } from "@/components/shell/role-intro";
import { RunnerPicker, RunnerRuns } from "@/features/runner/runner-runs";

export const metadata: Metadata = { title: "Runner" };

export default function RunnerPage() {
  return (
    <div className="flex flex-col gap-6">
      <RoleIntro role="runner" person={<RunnerPicker />} />
      <RunnerRuns />
    </div>
  );
}
