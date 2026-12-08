import type { Metadata } from "next";
import { DispatchBoard } from "@/features/dispatch/dispatch-board";

export const metadata: Metadata = { title: "Dispatch board" };

export default function DispatchPage() {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dispatch board</h1>
        <p className="text-muted">
          Stopped machines waiting for approval are highlighted at the top.
        </p>
      </div>
      <DispatchBoard />
    </div>
  );
}
