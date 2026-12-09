import { expect, test, type Page } from "@playwright/test";

/**
 * Visual regression snapshots of each role's main screen. The demo data is seeded relative
 * to "now", so the clock is frozen to make ages and timestamps repeatable. Baselines are
 * rendered on Linux, like CI; run `pnpm e2e:visual` (Docker) to check or update them anywhere.
 */
test.skip(
  process.platform !== "linux",
  "Visual baselines are rendered on Linux. Run `pnpm e2e:visual` to use Docker.",
);

const NOW = new Date("2026-03-02T09:30:00Z");
test.use({ timezoneId: "UTC" });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await page.emulateMedia({ reducedMotion: "reduce" });
});

function prefer(page: Page, prefs: Record<string, string>) {
  return page.addInitScript((p) => {
    for (const [key, value] of Object.entries(p))
      localStorage.setItem(`partrunner:pref:${key}`, value);
  }, prefs);
}

const SCREENS: {
  name: string;
  path: string;
  ready: (page: Page) => Promise<void>;
  prefs?: Record<string, string>;
}[] = [
  { name: "catalog", path: "/parts", ready: (p) => expect(p.getByText("21 parts")).toBeVisible() },
  {
    name: "request-form",
    path: "/parts/servo-drive-400w",
    ready: (p) => expect(p.getByRole("heading", { name: "Where is it needed?" })).toBeVisible(),
  },
  {
    name: "request-detail",
    path: "/requests/PR-1004",
    ready: (p) => expect(p.getByText("Progress")).toBeVisible(),
  },
  {
    name: "parts-desk",
    path: "/dispatch",
    ready: (p) => expect(p.getByText("10 of 10 requests")).toBeVisible(),
  },
  {
    name: "runner",
    path: "/runner",
    ready: (p) => expect(p.getByText("Ready for you at the parts desk")).toBeVisible(),
  },
  {
    name: "expert-dark",
    path: "/expert",
    prefs: { theme: "dark" },
    ready: (p) => expect(p.getByText("Needs you now")).toBeVisible(),
  },
  {
    name: "parts-desk-glove",
    path: "/dispatch",
    prefs: { glove: "on" },
    ready: (p) => expect(p.getByText("10 of 10 requests")).toBeVisible(),
  },
];

for (const screen of SCREENS) {
  test(`${screen.name} looks the same @mobile`, async ({ page }) => {
    await prefer(page, { theme: "light", ...screen.prefs });
    await page.goto(screen.path);
    await screen.ready(page);
    await expect(page).toHaveScreenshot(`${screen.name}.png`, { fullPage: true });
  });
}

test("the parts desk's order panel looks the same", async ({ page }) => {
  await prefer(page, { theme: "light" });
  await page.goto("/dispatch");
  await page.getByRole("button", { name: /Gear pump 16 cc\/rev/ }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveScreenshot("order-panel.png");
});
