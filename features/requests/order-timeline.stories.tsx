import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { applyAction, type OrderAction } from "@/lib/domain/order-machine";
import type { Order } from "@/lib/domain/schemas";
import { Card } from "@/components/ui/card";
import { OrderTimeline } from "./order-timeline";

const start = new Date("2026-12-08T07:40:00Z");

function orderAfter(delivery: Order["delivery"], actions: OrderAction[]): Order {
  let order: Order = {
    id: "PR-1042",
    partId: "hydraulic-pump-16cc",
    partName: "Gear pump 16 cc/rev",
    quantity: 1,
    location: { lineId: "line-4", station: "Molder" },
    urgency: "machine_down",
    delivery,
    requestedBy: "tech-alex",
    status: "requested",
    createdAt: start.toISOString(),
    events: [{ type: "status", status: "requested", at: start.toISOString() }],
  };
  actions.forEach((action, i) => {
    order = applyAction(order, action, new Date(start.getTime() + (i + 1) * 6 * 60_000));
  });
  return order;
}

const meta: Meta<typeof OrderTimeline> = {
  title: "Requests/Order timeline",
  component: OrderTimeline,
  decorators: [
    (Story) => (
      <Card className="max-w-md p-5">
        <Story />
      </Card>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof OrderTimeline>;

export const JustRequested: Story = { args: { order: orderAfter("runner", []) } };

export const RunnerOnTheWay: Story = {
  args: {
    order: orderAfter("runner", [
      { type: "approve" },
      { type: "startPicking" },
      { type: "dispatch", runner: "Jonas Weber" },
    ]),
  },
};

export const ExpertOnSite: Story = {
  args: {
    order: orderAfter("expert", [
      { type: "approve" },
      { type: "assignExpert", expertId: "exp-lena" },
      { type: "advanceExpert" },
      { type: "advanceExpert" },
    ]),
  },
};

export const Delivered: Story = {
  args: {
    order: orderAfter("runner", [
      { type: "approve" },
      { type: "startPicking" },
      { type: "dispatch", runner: "Mira Hoffmann" },
      { type: "deliver" },
    ]),
  },
};

export const Cancelled: Story = {
  args: {
    order: orderAfter("runner", [
      { type: "approve" },
      { type: "cancel", reason: "Machine fixed without the part" },
    ]),
  },
};
