import { Suspense, type ReactNode } from "react";
import { RoleIntro, WorkingAsName } from "@/components/shell/role-intro";
import { TechnicianTabs, TechnicianTabsFallback } from "@/features/requests/technician-tabs";
import { CURRENT_TECHNICIAN } from "@/lib/catalog/data";

export default function TechnicianLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <RoleIntro role="mechanic" person={<WorkingAsName name={CURRENT_TECHNICIAN.name} />} />
      <Suspense fallback={<TechnicianTabsFallback />}>
        <TechnicianTabs />
      </Suspense>
      {children}
    </div>
  );
}
