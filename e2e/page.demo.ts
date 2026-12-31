// The demo as people use it, at a desk's size and a phone's: choosing, the address, both languages, and accessibility.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const shows = async (page: Page, ship: string) => {
  await expect(page.locator("#scene")).toHaveAttribute("data-shows", new RegExp(`^${ship}( |$)`), { timeout: 60_000 });
};
let wrong: string[] = [];
test.beforeEach(({ page }) => {
  wrong = [];
  page.on("pageerror", (problem) => wrong.push(problem.message));
  page.on("console", (message) => {
    if (message.type() === "error") wrong.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) wrong.push(`${response.status()} ${response.url()}`);
  });
});
test.afterEach(() => {
  expect(wrong).toEqual([]);
});

test("shows a ship of every kind and keeps the choice in the address", async ({ page }) => {
  await page.goto("/");
  await shows(page, "titanic");
  for (const [kind, ship, count] of [["cruise", "star-of-the-seas", 12], ["ferry", "gabriella", 1], ["landing", "ocisly", 9], ["recovery", "bob", 10], ["liner", "titanic", 1]] as const) {
    await page.locator(`#kind [data-value="${kind}"]`).click();
    await expect(page.locator("#cards button:visible")).toHaveCount(count);
    await page.locator(`#cards [data-value="${ship}"]`).click();
    await shows(page, ship);
    await expect(page).toHaveURL(new RegExp(`/${ship}/`));
  }
  await expect(page.locator("#facts")).toContainText("269.06 m");
  await page.locator('#views [data-value="bow"]').click();
  await page.locator('#lamps [data-value="night"]').click();
  await page.locator('#details-of [data-value="far"]').click();
  await expect(page.locator("#scene")).toHaveAttribute("data-shows", "titanic far", { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.toString()).toBe("kind=liner&view=bow&night=1&detail=far");
  await expect(page.locator("#import")).toContainText('detail: "far"');
});

test("an address opens the ship, the view and the light that it names", async ({ page }) => {
  await page.goto("/ocisly/?view=above&night=1");
  await shows(page, "ocisly");
  await expect(page.locator("#facts-name")).toHaveText("Of Course I Still Love You");
  await expect(page.locator('#views [data-value="above"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#lamps [data-value="night"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#details-of")).toBeHidden();
});

test("search and lengths narrow the cards and the line-up", async ({ page }) => {
  await page.goto("/");
  await page.locator("#find").fill("タイタニック");
  await expect(page.locator("#cards button:visible")).toHaveCount(1);
  await page.locator("#find").fill("no such ship");
  await expect(page.locator("#none")).toBeVisible();
  await page.locator("#clear-filters").click();
  await page.locator("#filters").click();
  await page.locator('#length [data-value="over200"]').click();
  await expect(page.locator("#cards button:visible")).toHaveCount(13);
  await page.getByRole("tab", { name: "Line-up" }).click();
  await expect(page.locator("#to-scale li")).toHaveCount(13);
  await expect(page.locator("#to-scale li strong").first()).toHaveText("Legend of the Seas");
});

test("Gabriella's maker is named beside the facts and in the panel", async ({ page }) => {
  await page.goto("/gabriella/");
  await shows(page, "gabriella");
  await expect(page.locator("#facts")).toContainText("FHA_studios");
  await expect(page.locator('#facts a[href*="creativecommons.org"]')).toHaveCount(1);
});

test("the view is drawn, and it is not one flat colour", async ({ page }) => {
  await page.goto("/embed.html?ship=tianju");
  await shows(page, "tianju");
  await expect(page.locator("#scene")).toHaveAttribute("data-still", "", { timeout: 60_000 });
  expect((await page.locator("#scene").screenshot()).length).toBeGreaterThan(30_000);
});

test("reads in Japanese", async ({ page }) => {
  await page.goto("/titanic/?lang=ja");
  await shows(page, "titanic");
  await expect(page.locator("#facts-name")).toHaveText("タイタニック");
  await expect(page.locator("#facts")).toContainText("全長");
  await expect(page.locator("#note")).toContainText("客船");
});

test("the embed page shows one ship and its credits", async ({ page }) => {
  await page.goto("/embed.html?ship=gabriella&view=stern&lang=ja");
  await shows(page, "gabriella");
  await expect(page.locator("#name")).toHaveText("ガブリエラ 171.2 m");
  await expect(page.locator("kazoku-page-credits a:visible")).toBeVisible();
});

for (const theme of ["light", "dark"] as const)
  for (const path of ["/gabriella/", "/line-up/", "/sources/", "/use/", "/docs/"])
    test(`${path} has no accessibility faults, and no sideways scroll, in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      if (path === "/gabriella/") await shows(page, "gabriella");
      // The guides' pages are built by kazoku-ui; there a long code block cannot be reached with the keyboard yet, which is to be fixed in kazoku-ui.
      const found = await new AxeBuilder({ page }).disableRules(path === "/docs/" ? ["scrollable-region-focusable"] : []).analyze();
      expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" | ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
