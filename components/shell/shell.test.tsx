import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { navigationState } from "@/tests/navigation-mock";
import { fastBrowserApi, renderWithQuery, stored } from "@/tests/render";
import { ResetDemoButton, SimulateSwitch } from "./demo-controls";
import { GloveModeToggle } from "./glove-mode";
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

describe("GloveModeToggle", () => {
  it("turns glove mode on and off on <html> and remembers it", async () => {
    const user = userEvent.setup();
    render(<GloveModeToggle />);
    const button = screen.getByRole("button", { name: /Glove mode/ });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).not.toHaveAttribute("data-glove");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-glove");
    expect(window.localStorage.getItem("partrunner:pref:glove")).toBe("on");

    await user.click(button);
    expect(document.documentElement).not.toHaveAttribute("data-glove");
    expect(window.localStorage.getItem("partrunner:pref:glove")).toBe("off");
  });
});

describe("RoleNav", () => {
  it("marks the mechanic role current on request pages", () => {
    navigationState.pathname = "/requests/PR-1010";
    render(<RoleNav />);
    expect(screen.getByRole("link", { name: "Mechanic" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Parts desk" })).not.toHaveAttribute("aria-current");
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
