import type { Metadata } from "next";
import { MyRequests } from "@/features/requests/my-requests";

export const metadata: Metadata = { title: "My requests" };

export default function RequestsPage() {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-semibold tracking-tight">My requests</h1>
      <MyRequests />
    </div>
  );
}
