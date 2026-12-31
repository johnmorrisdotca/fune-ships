// The demo must never ask a lot of the machine: nothing is drawn at rest or out of sight, no graphics memory grows, and the canvas keeps within its budget.
import { COUNT_SCRIPT, canvasSize, gpuObjects, readCounts } from "@johnmorrisdotca/kazoku-ui/testing";
import { expect, type Page, test } from "@playwright/test";

const shows = async (page: Page, ship: string) => {
  await expect(page.locator("#scene")).toHaveAttribute("data-shows", new RegExp(`^${ship} `), { timeout: 60_000 });
  await expect(page.locator("#scene")).toHaveAttribute("data-still", "", { timeout: 60_000 });
};
async function drew(page: Page, ms: number) {
  const before = await readCounts(page);
  await page.waitForTimeout(ms);
  const after = await readCounts(page);
  return { draws: after.draws - before.draws, asked: after.rafRequests - before.rafRequests, ran: after.rafCallbacks - before.rafCallbacks };
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(COUNT_SCRIPT);
});

test("nothing is drawn at rest, and one frame waits at a time while it is turned", async ({ page }) => {
  await page.goto("/bob/");
  await shows(page, "bob");
  await page.waitForTimeout(1500);
  expect((await drew(page, 1200)).draws).toBe(0);
  const before = await readCounts(page);
  await page.locator("#scene").hover();
  await page.mouse.down();
  for (let i = 1; i < 12; i++) await page.mouse.move(400 + i * 12, 400);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  const after = await readCounts(page);
  expect(after.draws).toBeGreaterThan(before.draws);
  expect(Math.abs(after.rafRequests - before.rafRequests - (after.rafCallbacks - before.rafCallbacks))).toBeLessThanOrEqual(1);
});

test("nothing is drawn out of sight", async ({ page }) => {
  await page.goto("/bob/");
  await shows(page, "bob");
  await page.evaluate(() => {
    const space = document.createElement("div");
    space.style.height = "6000px";
    document.body.append(space);
    scrollTo(0, 6000);
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector<HTMLElement>('#lamps [data-value="night"]')?.click());
  await page.waitForTimeout(800);
  expect((await drew(page, 1200)).draws).toBe(0);
});

test("changing ships gives back what they took", async ({ page }) => {
  await page.goto("/bob/");
  await shows(page, "bob");
  const round = async () => {
    for (const ship of ["doug", "megan", "harvey-stone", "bob"]) {
      await page.locator(`#cards [data-value="${ship}"]`).click();
      await shows(page, ship);
      await page.waitForTimeout(600);
    }
    const counts = await readCounts(page);
    return { objects: gpuObjects(counts), contexts: counts.contexts };
  };
  await round();
  const first = await round();
  expect(await round()).toEqual(first);
});

test("the canvas keeps to its budget on a 5K screen", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2 });
  await page.goto("/bob/");
  await shows(page, "bob");
  const { pixels, side } = await canvasSize(page);
  expect(pixels).toBeLessThanOrEqual(6_100_000);
  expect(side).toBeLessThanOrEqual(4096);
  await page.close();
});
