import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HardHat, Inbox, Send, Truck } from "lucide-react";
import { useState } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card } from "./card";
import { ChoiceCards } from "./choice-cards";
import { Field, Input, Select, Textarea } from "./field";
import { EmptyState, ErrorState, LoadingBlock } from "./states";
import { StatusBadge } from "./status-badge";

const meta: Meta = { title: "Design system/Primitives" };
export default meta;
type Story = StoryObj;

export const Buttons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button>Primary</Button>
      <Button variant="accent">
        <Send aria-hidden />
        Send request
      </Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Cancel request</Button>
      <Button disabled>Disabled</Button>
      <Button size="sm">Small</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const StatusBadges: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {(
          ["requested", "approved", "picking", "in_transit", "delivered", "cancelled"] as const
        ).map((s) => (
          <StatusBadge key={s} status={s} />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>Hydraulics</Badge>
        <Badge tone="urgent">Machine down</Badge>
        <Badge tone="accent">
          <HardHat aria-hidden />
          Needs field expert
        </Badge>
        <Badge tone="good">In stock · 24</Badge>
        <Badge tone="warn">Low stock · 2</Badge>
      </div>
    </div>
  ),
};

export const FormFields: Story = {
  render: () => (
    <Card className="grid max-w-xl gap-4 p-5 sm:grid-cols-2">
      <Field label="Line">
        {(a11y) => (
          <Select {...a11y} defaultValue="">
            <option value="">Choose a line…</option>
            <option>Line 1 · Stamping</option>
          </Select>
        )}
      </Field>
      <Field label="Quantity" hint="4 in stock">
        {(a11y) => <Input {...a11y} type="number" defaultValue={1} />}
      </Field>
      <Field label="Station" error="Choose a station" className="sm:col-span-2">
        {(a11y) => (
          <Select {...a11y} defaultValue="">
            <option value="">Choose a station…</option>
          </Select>
        )}
      </Field>
      <Field label="Note (optional)" className="sm:col-span-2">
        {(a11y) => <Textarea {...a11y} placeholder="What failed?" />}
      </Field>
    </Card>
  ),
};

function ChoiceDemo() {
  const [value, setValue] = useState<"runner" | "expert">("expert");
  return (
    <ChoiceCards
      aria-label="Delivery method"
      value={value}
      onValueChange={setValue}
      className="max-w-lg"
      choices={[
        {
          value: "runner",
          title: (
            <span className="flex items-center gap-2">
              <Truck aria-hidden className="size-4" />
              Runner
            </span>
          ),
          description: "A runner brings the part to the station, about 20 min.",
        },
        {
          value: "expert",
          title: (
            <span className="flex items-center gap-2">
              <HardHat aria-hidden className="size-4" />A field expert brings and installs it
            </span>
          ),
          aside: <Badge tone="accent">Recommended</Badge>,
          description: "A field expert brings it and installs it with you, about 45 min.",
        },
      ]}
    />
  );
}

export const ChoiceCardGroup: Story = { render: () => <ChoiceDemo /> };

export const Loading: Story = {
  render: () => <LoadingBlock label="Loading requests" rows={3} />,
};

export const Empty: Story = {
  render: () => (
    <EmptyState
      icon={Inbox}
      title="No requests yet"
      action={
        <Button variant="secondary" size="sm">
          Find a part
        </Button>
      }
    >
      When you request a part, you can follow it here until it reaches your station.
    </EmptyState>
  ),
};

export const Error: Story = {
  render: () => (
    <ErrorState
      error={new globalThis.Error("The parts server did not answer. Try again.")}
      onRetry={() => {}}
    />
  ),
};
