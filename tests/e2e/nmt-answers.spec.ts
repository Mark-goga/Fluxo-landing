// The two NMT pages that answer on the first screen: the gender of a noun by a typed word, and the
// whole table of trigonometric values with its own print sheet.
import { expect, test } from "@playwright/test";

const GENDER = "/uk/nmt/ukrainska-mova/rid-imennykiv/";
const TRIG = "/uk/nmt/matematyka/tryhonometriia/";

test("a typed noun is answered with a sentence and a rule", async ({ page }) => {
  await page.goto(GENDER);
  const lookup = page.locator("[data-ng-lookup]");
  const input = lookup.locator('[data-ng="input"]');
  const sentence = lookup.locator('[data-ng="sentence"]');
  await expect(sentence).toContainText("Кенгуру — іменник чоловічого роду: великий кенгуру.");

  await input.fill("далекий путь чи далека путь");
  await expect(sentence).toContainText("Путь — іменник жіночого роду: далека путь.");
  await expect(lookup.locator('[data-ng="rule"]')).toContainText("жіночого роду");

  await input.fill("ка");
  await expect(lookup.locator("[data-ng-word]:visible")).toHaveText(["какаду", "кашне", "кафе"]);
  await lookup.locator("[data-ng-word]", { hasText: "кашне" }).click();
  await expect(input).toHaveValue("кашне");
  await expect(sentence).toContainText("Кашне — іменник середнього роду: тепле кашне.");

  await lookup.locator('[data-ng="more"]').click();
  await expect(page).toHaveURL(/#slovo-kashne$/);
  await expect(page.locator("#slovo-kashne")).toBeInViewport();

  await input.fill("собака");
  await expect(lookup.locator('[data-ng="answer"]')).toBeHidden();
  await expect(lookup.locator('[data-ng="missing"]')).toContainText("«собака»");
  await expect(lookup.locator('[data-ng="dictionary"]')).toHaveAttribute("href", `https://slovnyk.ua/index.php?swrd=${encodeURIComponent("собака")}`);
});

test("a link to one noun opens the page at it", async ({ page }) => {
  await page.goto(`${GENDER}#slovo-kenhuru`);
  await expect(page.locator("#slovo-kenhuru")).toBeInViewport();
});

test("the whole trigonometric table is on the first screen and prints alone", async ({ page }) => {
  await page.goto(TRIG);
  const table = page.locator("[data-trig-table]");
  await expect(table.locator("tbody tr")).toHaveCount(17);
  await expect(table.locator("tbody tr").first()).toBeInViewport();
  await expect(table.locator("tbody tr").nth(9)).toHaveText(/210°\s*7π\/6\s*−1\/2\s*−√3\/2\s*√3\/3\s*√3/);

  await page.evaluate(() => {
    window.print = () => undefined;
  });
  await table.locator("[data-trig-print]").click();
  await page.emulateMedia({ media: "print" });
  await expect(table.locator("tbody tr").last()).toBeVisible();
  await expect(page.locator("h1")).toBeHidden();
  await expect(page.locator("[data-quiz-player]")).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("h1")).toBeVisible();
});
