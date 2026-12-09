import type { Metadata } from "next";
import { MyRequests } from "@/features/requests/my-requests";

export const metadata: Metadata = { title: "My requests" };

export default function RequestsPage() {
  return (
    <div className="flex flex-col gap-5">
      <h2 className="sr-only">My requests</h2>
      <MyRequests />
    </div>
  );
}
