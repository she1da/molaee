import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PARTS } from "@/lib/catalog/data";
import { PartCatalog } from "./part-catalog";

const meta: Meta<typeof PartCatalog> = {
  title: "Technician/Part catalog",
  component: PartCatalog,
};
export default meta;
type Story = StoryObj<typeof PartCatalog>;

export const FullCatalog: Story = { args: { parts: PARTS } };

export const FewParts: Story = { args: { parts: PARTS.slice(0, 3) } };

export const NoParts: Story = { args: { parts: [] } };
