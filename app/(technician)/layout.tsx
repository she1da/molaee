import { Suspense, type ReactNode } from "react";
import { TechnicianTabs, TechnicianTabsFallback } from "@/features/requests/technician-tabs";

export default function TechnicianLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<TechnicianTabsFallback />}>
        <TechnicianTabs />
      </Suspense>
      {children}
    </div>
  );
}
