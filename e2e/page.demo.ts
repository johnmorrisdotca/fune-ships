import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const shows = (page: Page, address: string) => expect(page.locator("#stage")).toHaveAttribute("data-shows", address, { timeout: 60_000 });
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
  await shows(page, "ship=star-of-the-seas");
  for (const [kind, ship] of [["ferry", "gabriella"], ["landing", "ocisly"], ["recovery", "bob"], ["liner", "titanic"]]) {
    await page.locator(`#kinds [data-name="${kind}"]`).click();
    await shows(page, `ship=${ship}`);
    expect(page.url()).toContain(`ship=${ship}`);
  }
  await expect(page.locator("#facts")).toContainText("269.06 m");
  await page.locator('#views [data-name="bow"]').click();
  await page.locator("#night").click();
  await page.locator("#far").click();
  await shows(page, "ship=titanic&detail=far&view=bow&night=1");
  await expect(page.locator("#night")).toHaveText("Daylight");
});

test("Gabriella's maker is named beside the facts", async ({ page }) => {
  await page.goto("/?ship=gabriella");
  await shows(page, "ship=gabriella");
  await expect(page.locator("#credit")).toContainText("FHA_studios");
  await expect(page.locator("#credit a")).toHaveCount(2);
  await expect(page.locator("#far")).toBeHidden();
});

test("a view is drawn, and it is not one flat colour", async ({ page }) => {
  await page.goto("/embed.html?ship=tianju");
  await shows(page, "tianju");
  await page.waitForTimeout(1500);
  expect((await page.locator("#stage canvas").screenshot()).length).toBeGreaterThan(30_000);
});

test("reads in Japanese", async ({ page }) => {
  await page.goto("/?ship=titanic&lang=ja");
  await shows(page, "ship=titanic");
  await expect(page.locator("#title-word")).toHaveText("船を選ぶ");
  await expect(page.locator("#name")).toHaveText("タイタニック");
  await expect(page.locator("#facts")).toContainText("全長");
  await expect(page.locator("#note")).toBeHidden();
});

test("the embed page shows one ship and its credits", async ({ page }) => {
  await page.goto("/embed.html?ship=gabriella&view=stern&lang=ja");
  await shows(page, "gabriella");
  await expect(page.locator("kazoku-page-credits a")).toBeVisible();
});

for (const theme of ["light", "dark"]) {
  test(`has no accessibility faults, and no sideways scroll, in ${theme}`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&ship=gabriella`);
    await shows(page, "ship=gabriella");
    const found = await new AxeBuilder({ page }).analyze();
    expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" | ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
