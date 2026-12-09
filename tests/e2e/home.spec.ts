import { expect, test, type Page } from "@playwright/test";

/** The story's current scene, as the drawing marks it. */
const scene = (page: Page) => page.locator("[data-story-scene]");

/** Bring the story on screen and wait until it is playing. */
async function showStory(page: Page) {
  await page.locator("section[aria-labelledby=rescue-heading]").scrollIntoViewIfNeeded();
  await expect(scene(page)).toHaveAttribute("data-playing", "true");
}

/**
 * Steps the page clock in small increments and returns the scenes in the order they
 * appear, up to `count` changes. The fake clock also ticks in real time, so tests check
 * the order of scenes rather than exact timings.
 */
async function nextScenes(page: Page, count: number) {
  const seen: string[] = [];
  let current = await scene(page).getAttribute("data-story-scene");
  for (let step = 0; seen.length < count && step < 400; step++) {
    await page.clock.runFor(200);
    const now = await scene(page).getAttribute("data-story-scene");
    if (now && now !== current) seen.push((current = now));
  }
  return seen;
}

const ORDER = ["breakdown", "request", "jet", "parachute", "install", "driveoff", "rollin"];

/** The `count` scenes that come after `from`, going round the loop. */
const after = (from: string, count: number) =>
  Array.from({ length: count }, (_, i) => ORDER[(ORDER.indexOf(from) + 1 + i) % ORDER.length]);

const runningInStory = (page: Page) =>
  page.evaluate(
    () =>
      document
        .querySelector(".rescue")!
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === "running").length,
  );

test.describe("homepage story", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto("/");
  });

  test("plays every scene and loops, with nothing to click @mobile", async ({ page }) => {
    await showStory(page);
    await expect(
      page.getByRole("button", { name: /Stop the machine|Skip|Stop it again/ }),
    ).toHaveCount(0);

    // Two full loops, each scene following the one before.
    const start = (await scene(page).getAttribute("data-story-scene"))!;
    expect(await nextScenes(page, 14)).toEqual(after(start, 14));
  });

  test("pauses and plays from the same scene", async ({ page }) => {
    await showStory(page);
    await nextScenes(page, 1);

    await page.getByRole("button", { name: "Pause animation" }).click();
    await expect(scene(page)).toHaveAttribute("data-playing", "false");
    const paused = (await scene(page).getAttribute("data-story-scene"))!;
    await page.clock.runFor(10_000);
    await expect(scene(page)).toHaveAttribute("data-story-scene", paused);
    await expect.poll(() => runningInStory(page)).toBe(0);

    await page.getByRole("button", { name: "Play animation" }).click();
    expect(await nextScenes(page, 1)).toEqual(after(paused, 1));
  });

  test("waits while it's scrolled out of view", async ({ page }) => {
    await showStory(page);
    await page.locator("main footer").scrollIntoViewIfNeeded();
    await expect(scene(page)).toHaveAttribute("data-playing", "false");
    const left = (await scene(page).getAttribute("data-story-scene"))!;
    await page.clock.runFor(10_000);
    await expect(scene(page)).toHaveAttribute("data-story-scene", left);
  });
});

test("reduced motion: the last frame and the steps, and nothing moves", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await page.locator("section[aria-labelledby=rescue-heading]").scrollIntoViewIfNeeded();
  await expect(scene(page)).toHaveAttribute("data-story-scene", "done");
  await expect(scene(page)).toHaveAttribute("data-playing", "false");
  await expect(page.getByRole("list", { name: "What happened" }).getByRole("listitem")).toHaveCount(
    6,
  );
  await expect(page.getByRole("button", { name: /animation/ })).toHaveCount(0);
  await expect(page.getByText(/Sheyda Ahmadi pour/)).toHaveCount(1);
  await expect(page.locator("main footer")).toContainText("Designed by Sheyda Ahmadi pour");
  await expect(page.getByText("spare parts", { exact: true }).locator("..")).toContainText("21");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await context.close();
});
