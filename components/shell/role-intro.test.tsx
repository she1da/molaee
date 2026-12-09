import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RoleIntro, WorkingAsName } from "./role-intro";
import { ROLES } from "./roles";

describe("RoleIntro", () => {
  it.each(ROLES.map((r) => [r.key, r] as const))(
    "%s: says the step, the job, who is next and who is working, in that order",
    (key, role) => {
      const { container } = render(
        <RoleIntro role={key} person={<WorkingAsName name="Test Person" />} />,
      );
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(role.label);

      const text = container.textContent ?? "";
      const order = [
        `Step ${role.step} of 3`,
        role.label,
        "Your job:",
        "Hands off to",
        "Working as",
        "Test Person",
      ].map((part) => text.indexOf(part));
      expect(order.every((i) => i >= 0)).toBe(true);
      expect(order).toEqual([...order].sort((a, b) => a - b));

      for (const next of role.handsOffTo) {
        expect(screen.getByRole("link", { name: next.label })).toHaveAttribute("href", next.href);
      }
    },
  );

  it("sends the parts desk on to either deliverer", () => {
    render(<RoleIntro role="partsDesk" person={null} />);
    expect(screen.getByText(/Hands off to/)).toHaveTextContent(
      "Hands off to Runner, who drops it off, or Field expert, who installs it.",
    );
  });
});
