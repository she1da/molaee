import type { Metadata } from "next";
import { DispatchBoard } from "@/features/dispatch/dispatch-board";

export const metadata: Metadata = { title: "Parts desk" };

export default function DispatchPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Parts desk</h1>
        <p className="text-muted">
          Stopped machines waiting for approval are highlighted at the top.
        </p>
      </div>
      <DispatchBoard />
    </div>
  );
}
