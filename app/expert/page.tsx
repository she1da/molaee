import type { Metadata } from "next";
import { RoleIntro } from "@/components/shell/role-intro";
import { ExpertJobs, ExpertPicker } from "@/features/expert/expert-jobs";

export const metadata: Metadata = { title: "Field expert" };

export default function ExpertPage() {
  return (
    <div className="flex flex-col gap-6">
      <RoleIntro role="expert" person={<ExpertPicker />} />
      <ExpertJobs />
    </div>
  );
}
