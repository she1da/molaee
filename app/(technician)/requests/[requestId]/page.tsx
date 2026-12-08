import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/ui/states";
import { RequestDetail } from "@/features/requests/request-detail";

export const metadata: Metadata = { title: "Request" };

export default function RequestPage({ params }: PageProps<"/requests/[requestId]">) {
  return (
    <Suspense fallback={<LoadingBlock label="Loading request" rows={2} />}>
      <RequestDetail params={params} />
    </Suspense>
  );
}
