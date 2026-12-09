import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Order } from "@/lib/domain/schemas";
import { RequestSummary } from "./request-summary";

const order: Order = {
  id: "PR-1006",
  partId: "contactor-32a",
  partName: "Contactor 32 A, 24 V DC coil",
  quantity: 1,
  location: { lineId: "line-2", station: "CNC 3" },
  urgency: "machine_down",
  delivery: "runner",
  requestedBy: "tech-alex",
  status: "picking",
  createdAt: "2026-12-09T08:00:00.000Z",
  events: [],
};

const meta: Meta<typeof RequestSummary> = {
  title: "Requests/Request summary",
  component: RequestSummary,
  args: { order, now: new Date("2026-12-09T08:14:00.000Z") },
};
export default meta;
type Story = StoryObj<typeof RequestSummary>;

export const ReadyToCollect: Story = {
  args: {
    action: (
      <Button variant="accent">
        <PackageCheck aria-hidden />
        Collect it
      </Button>
    ),
  },
};
export const ExpertJob: Story = {
  args: { order: { ...order, delivery: "expert", status: "approved", urgency: "planned" } },
};
export const Delivered: Story = { args: { order: { ...order, status: "delivered" }, now: null } };
export const Cancelled: Story = { args: { order: { ...order, status: "cancelled" }, now: null } };
