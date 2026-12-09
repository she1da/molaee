import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { RoleIntro, WorkingAsName } from "./role-intro";

const meta: Meta<typeof RoleIntro> = {
  title: "Shell/Role intro",
  component: RoleIntro,
  args: { person: <WorkingAsName name="Alex Moreau" /> },
};
export default meta;
type Story = StoryObj<typeof RoleIntro>;

export const Mechanic: Story = { args: { role: "mechanic" } };
export const PartsDesk: Story = { args: { role: "partsDesk" } };
export const Runner: Story = { args: { role: "runner" } };
export const FieldExpert: Story = { args: { role: "expert" } };
