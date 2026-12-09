import type { Metadata } from "next";
import { RoleIntro, WorkingAsName } from "@/components/shell/role-intro";
import { PARTS_DESK_CLERK } from "@/lib/catalog/data";
import { DispatchBoard } from "@/features/dispatch/dispatch-board";

export const metadata: Metadata = { title: "Parts desk" };

export default function DispatchPage() {
  return (
    <div className="flex flex-col gap-6">
      <RoleIntro role="partsDesk" person={<WorkingAsName name={PARTS_DESK_CLERK} />} />
      <DispatchBoard />
    </div>
  );
}
