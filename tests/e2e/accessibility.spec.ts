import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES: { path: string; ready: (page: Page) => Promise<void> }[] = [
  { path: "/", ready: (p) => expect(p.getByRole("heading", { level: 1 })).toBeVisible() },
  { path: "/parts", ready: (p) => expect(p.getByText("21 parts")).toBeVisible() },
  {
    path: "/parts/servo-drive-400w",
    ready: (p) => expect(p.getByRole("heading", { name: "Where is it needed?" })).toBeVisible(),
  },
  { path: "/requests", ready: (p) => expect(p.getByText("In progress")).toBeVisible() },
  { path: "/requests/PR-1004", ready: (p) => expect(p.getByText("Progress")).toBeVisible() },
  { path: "/dispatch", ready: (p) => expect(p.getByRole("table")).toBeVisible() },
  { path: "/expert", ready: (p) => expect(p.getByText("My active jobs")).toBeVisible() },
];

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`);
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`${theme} theme`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("partrunner:pref:theme", t), theme);
    });

    for (const route of ROUTES) {
      test(`${route.path} has no serious accessibility violations`, async ({ page }) => {
        await page.goto(route.path);
        await route.ready(page);
        await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
        expect(await seriousViolations(page)).toEqual([]);
      });
    }

    test("the dispatcher's detail panel has no serious violations", async ({ page }) => {
      await page.goto("/dispatch");
      await page.getByRole("button", { name: /Inductive proximity sensor M12/ }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await seriousViolations(page)).toEqual([]);
    });

    test("later request steps have no serious violations", async ({ page }) => {
      await page.goto("/parts/servo-drive-400w");
      await page.getByLabel("Line").selectOption({ index: 1 });
      await page.getByLabel("Station").selectOption({ index: 1 });
      await page.getByRole("button", { name: "Continue" }).click();
      expect(await seriousViolations(page)).toEqual([]);
      await page.getByRole("button", { name: "Continue" }).click();
      expect(await seriousViolations(page)).toEqual([]);
    });
  });
}

test("the board works from the keyboard: open, act, close and return focus", async ({ page }) => {
  await page.goto("/dispatch");
  const trigger = page.getByRole("button", { name: /Inductive proximity sensor M12/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Approve request" })).toBeVisible();

  // Focus stays inside the panel.
  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/parts");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});
