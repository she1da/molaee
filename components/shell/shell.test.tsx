import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { navigationState } from "@/tests/navigation-mock";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { ResetDemoButton, SimulateSwitch } from "./demo-controls";
import { RoleNav } from "./role-nav";
import { ThemeToggle } from "./theme";

vi.mock("@/lib/api/browser", () => fastBrowserApi());

describe("ThemeToggle", () => {
  it("cycles system → light → dark and applies the theme to <html>", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const button = screen.getByRole("button", { name: /Theme: match system/ });
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("light"));

    await user.click(button);
    expect(screen.getByRole("button", { name: /Theme: light/ })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Theme: light/ }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(window.localStorage.getItem("partrunner:pref:theme")).toBe("dark");
  });
});

describe("RoleNav", () => {
  it("marks the technician role current on request pages", () => {
    navigationState.pathname = "/requests/PR-1010";
    render(<RoleNav />);
    expect(screen.getByRole("link", { name: "Technician" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Dispatcher" })).not.toHaveAttribute("aria-current");
    navigationState.pathname = "/";
  });
});

describe("demo controls", () => {
  it("persists the simulation switch", async () => {
    const user = userEvent.setup();
    render(<SimulateSwitch />);
    await user.click(screen.getByRole("switch", { name: "Simulate activity" }));
    expect(screen.getByRole("switch", { name: "Simulate activity" })).toBeChecked();
    expect(window.localStorage.getItem("partrunner:pref:simulate")).toBe("on");
  });

  it("resets the demo data only after confirmation", async () => {
    window.localStorage.setItem(
      "partrunner:db:v1",
      JSON.stringify({ version: 1, nextNumber: 5000, orders: [] }),
    );
    const { user } = renderWithQuery(<ResetDemoButton />);
    await user.click(screen.getByRole("button", { name: "Reset demo data" }));
    await user.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(stored()?.orders).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Reset demo data" }));
    await user.click(await screen.findByRole("button", { name: "Reset demo" }));
    await waitFor(() => expect(stored()?.orders.length).toBe(10));
  });
});
