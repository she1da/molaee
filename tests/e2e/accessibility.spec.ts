import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROUTES: { path: string; ready: (page: Page) => Promise<void> }[] = [
  { path: "/", ready: homeSettled },
  { path: "/parts", ready: (p) => expect(p.getByText("21 parts")).toBeVisible() },
  {
    path: "/parts/servo-drive-400w",
    ready: (p) => expect(p.getByRole("heading", { name: "Where is it needed?" })).toBeVisible(),
  },
  { path: "/requests", ready: (p) => expect(p.getByText("In progress")).toBeVisible() },
  { path: "/requests/PR-1004", ready: (p) => expect(p.getByText("Progress")).toBeVisible() },
  { path: "/dispatch", ready: (p) => expect(p.getByRole("table")).toBeVisible() },
  { path: "/expert", ready: (p) => expect(p.getByText("Needs you now")).toBeVisible() },
  { path: "/runner", ready: (p) => expect(p.getByText("Ready for you at the parts desk")).toBeVisible() },
];

/** Scroll the homepage so every doodle draws, play stop-the-line to the end, let motion finish. */
async function homeSettled(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const section of await page.locator("main section, main footer").all()) {
    await section.scrollIntoViewIfNeeded();
  }
  await page.locator("main footer").scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  const stop = page.getByRole("button", { name: "Stop the machine" });
  expect(await seriousViolations(page)).toEqual([]);
  await stop.click();
  await page.getByRole("button", { name: "Skip to the end" }).click();
  await expect(page.getByRole("button", { name: "Stop it again" })).toBeFocused();
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => a.playState !== "running" || a.effect?.getTiming().iterations === Infinity),
  );
  await page.waitForTimeout(700);
}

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

test("stop-the-line plays one request to the end and credits the author", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Stop the machine" }).click();
  await expect(page.getByText("Stopped", { exact: true })).toBeVisible();
  const steps = page.getByRole("list", { name: "What happens next" });
  await expect(steps.getByRole("listitem")).toHaveCount(3, { timeout: 3_000 });
  // It finishes by itself in about 11 seconds.
  await expect(page.getByText("Running again", { exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/^Built by Sheyda Ahmadi pour\./)).toBeVisible();
  await expect(page.locator("[aria-labelledby=stop-heading] [aria-live=polite]")).toHaveText(
    /Line 3 is running again after 18 minutes/,
  );
  await page.getByRole("button", { name: "Stop it again" }).click();
  await expect(page.getByText("Stopped", { exact: true })).toBeVisible();
});

test("reduced motion: the page is complete and nothing moves until asked", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("spare parts", { exact: true }).locator("..")).toContainText("21");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.getByRole("button", { name: "Stop the machine" }).press("Enter");
  await page.getByRole("button", { name: "Skip to the end" }).press("Enter");
  await expect(page.getByRole("link", { name: "See my work on GitHub" })).toBeVisible();
  await context.close();
});

test("the skip link moves focus to the main content", async ({ page }) => {
  await page.goto("/parts");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test.describe("glove mode", () => {
  test("is remembered, applies before paint and makes every control big @mobile", async ({
    page,
  }) => {
    await page.goto("/runner");
    const toggle = page.getByRole("button", { name: /Glove mode/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");

    // Set by the inline head script on reload, before React hydrates.
    await page.reload({ waitUntil: "commit" });
    await expect(page.locator("html")).toHaveAttribute("data-glove", "");
    await expect(page.getByText("Ready for you at the parts desk")).toBeVisible();

    const small = await page
      .locator("main button:visible, main select:visible, main input:not([type=checkbox]):visible")
      .evaluateAll((els) =>
        els
          .map((el) => ({ el: el.outerHTML.slice(0, 80), h: el.getBoundingClientRect().height }))
          .filter(({ h }) => h < 56),
      );
    expect(small).toEqual([]);
  });

  for (const route of ROUTES.filter((r) => r.path !== "/")) {
    test(`${route.path} has no serious accessibility violations`, async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem("partrunner:pref:glove", "on"));
      await page.goto(route.path);
      await route.ready(page);
      expect(await seriousViolations(page)).toEqual([]);
    });
  }
});
