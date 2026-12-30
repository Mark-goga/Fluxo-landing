// The grade calculators as a pupil uses them: tap grades and read the average, set a goal, reload and
// find everything still there; convert points and percent, enter the school's own limits.
import { expect, test, type Page } from "@playwright/test";

const AVERAGE = "/de/notenrechner/";
const POINTS = "/de/notenpunkte-in-noten/";

const open = async (page: Page, path: string, ready: string) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(path);
  await expect(page.locator(ready)).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "page wider than the screen").toBeLessThanOrEqual(1);
  return errors;
};

const openAverage = (page: Page) => open(page, AVERAGE, "[data-gc-ready]");
const openPoints = (page: Page) => open(page, POINTS, "[data-gs-ready]");

test("the average starts from the example and counts the pupil's own grades", async ({ page }) => {
  const errors = await openAverage(page);
  const panel = page.locator('[data-gc-panel="subject"]');
  const result = panel.locator("[data-gc-result]");
  await expect(result).toContainText("Beispiel");
  await expect(result).toContainText("2,68");
  await expect(panel.locator("[data-gc-answer]")).toContainText("Für eine 2 brauchst du mindestens eine 1−.");

  const written = panel.locator('[data-gc-group="0"]');
  const oral = panel.locator('[data-gc-group="1"]');
  await written.locator('[data-gc-key="4"]').click();
  await expect(result).not.toContainText("Beispiel");
  await expect(result).toContainText("4,00");
  await written.locator('[data-gc-mark="+"]').click();
  await expect(result).toContainText("3,70");
  await written.locator('[data-gc-weight="2"]').click();
  await written.locator("input[inputmode]").fill("2,5");
  await written.locator("input[inputmode]").press("Enter");
  await expect(result).toContainText("3,30");
  await oral.locator('[data-gc-key="2"]').click();
  await expect(result).toContainText("2,65");
  await panel.locator('[data-gc-share="1"]').click();
  await expect(result).toContainText("2,87");
  await expect(panel.locator('[data-gc-percent="0"]')).toHaveText("67 %");

  await page.reload();
  await expect(result).toContainText("2,87");
  await expect(written.locator("[data-gc-chip]")).toHaveCount(2);

  await written.locator("[data-gc-chip]").first().click();
  await written.locator("[data-gc-remove]").click();
  await expect(written.locator("[data-gc-chip]")).toHaveCount(1);
  await panel.locator("[data-gc-clear]").click();
  await expect(panel.locator("[data-gc-chip]")).toHaveCount(0);
  await expect(panel.locator("[data-gc-goal-block]")).toBeHidden();
  expect(errors).toEqual([]);
});

test("the goal says what is needed, what is safe and what is out of reach", async ({ page }) => {
  const errors = await openAverage(page);
  const panel = page.locator('[data-gc-panel="subject"]');
  const answer = panel.locator("[data-gc-answer]");
  await panel.locator('[data-gc-goal="1"]').click();
  await expect(answer).toContainText("nicht mehr drin");
  await panel.locator('[data-gc-goal="4"]').click();
  await expect(answer).toContainText("Die 4 ist sicher");
  await panel.locator('[data-gc-goal="2"]').click();
  await panel.locator("[data-gc-next-group]").selectOption("1");
  await expect(answer).toContainText("Für eine 2 brauchst du mindestens eine 2+.");
  await expect(answer.locator(".gc-outcome.is-reached")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("a wrong grade is refused with the reason, and storage that is broken does not break the page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("fluxo:tools:v1:grades:de", '{"task":"subject","tasks":{"subject":{"grades":[[{"value":99}]]}}}'));
  const errors = await openAverage(page);
  const written = page.locator('[data-gc-panel="subject"] [data-gc-group="0"]');
  await written.locator("input[inputmode]").fill("9");
  await written.locator("input[inputmode]").press("Enter");
  await expect(written.locator("[data-gc-problem]")).toBeVisible();
  await expect(page.locator('[data-gc-panel="subject"] [data-gc-result]')).toContainText("2,68");
  expect(errors).toEqual([]);
});

test("the report and the upper school count on their own scales", async ({ page }) => {
  const errors = await openAverage(page);
  await page.locator('[data-gc-tab="report"]').click();
  await expect(page.locator('[data-gc-panel="report"] [data-gc-result]')).toContainText("2,38");
  await page.locator('[data-gc-tab="course"]').click();
  const course = page.locator('[data-gc-panel="course"]');
  await expect(course.locator("[data-gc-result]")).toContainText("Das entspricht der Note 2−.");
  await course.locator('[data-gc-goal="12"]').click();
  await expect(course.locator("[data-gc-answer]")).toContainText("Für 12 Punkte im Kurs brauchst du mindestens 15 Punkte.");
  await page.reload();
  await expect(course).toBeVisible();
  expect(errors).toEqual([]);
});

test("the calculator prints alone", async ({ page }) => {
  await openAverage(page);
  await page.evaluate(() => {
    window.print = () => undefined;
  });
  await page.locator('[data-gc-panel="subject"] [data-gc-print]').click();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("h1")).toBeHidden();
  await expect(page.locator('[data-gc-panel="subject"] [data-gc-result]')).toBeVisible();
  await expect(page.locator('[data-gc-panel="subject"] .gc-keys').first()).toBeHidden();
  await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
  await expect(page.locator("h1")).toBeVisible();
});

test("points, percent and a test's points become grades", async ({ page }) => {
  const errors = await openPoints(page);
  const points = page.locator("[data-gs-points-result]");
  await page.locator('[data-gs-points="10"]').click();
  await expect(points).toContainText("2−");
  await expect(points).toContainText("2,3");
  await page.locator('[data-gs-field="points"]').fill("10,5");
  await expect(points).toContainText("2,2");
  await page.locator('[data-gs-field="points"]').fill("16");
  await expect(points).toContainText("von 0 bis 15");

  await page.locator('[data-gs-tab="percent"]').click();
  const percent = page.locator('[data-gs-score="percent"]');
  await expect(percent.locator(".gc-card b")).toHaveText(["2", "2", "3"]);
  await page.locator('[data-gs-field="percent"]').fill("39,9");
  await expect(percent.locator(".gc-card b")).toHaveText(["5+", "5", "5"]);

  await page.locator('[data-gs-tab="test"]').click();
  const score = page.locator('[data-gs-score="test"]');
  await expect(score).toContainText("Das sind 68 %.");
  await expect(score).toContainText("Noch 1 Punkt bis zur 2−");
  await page.locator('[data-gs-field="got"]').fill("51");
  await expect(score).toContainText("mehr, als es zu erreichen gibt");
  expect(errors).toEqual([]);
});

test("the school's own limits join the others and stay after a reload", async ({ page }) => {
  const errors = await openPoints(page);
  await page.locator('[data-gs-tab="test"]').click();
  const panel = page.locator('[data-gs-panel="test"]');
  await panel.locator("summary").click();
  await panel.locator('[data-gs-own="2"]').fill("70");
  await expect(panel.locator(".gc-card-name").first()).toHaveText("Dein Schlüssel");
  await expect(panel.locator(".gc-card b").first()).toHaveText("4");
  await expect(panel.locator("[data-gs-key]")).toHaveValue("own");
  await panel.locator('[data-gs-own="2"]').fill("80");
  await expect(panel.locator("[data-gs-own-problem]")).toBeVisible();
  await expect(panel.locator(".gc-card")).toHaveCount(3);
  await panel.locator('[data-gs-own="2"]').fill("70");
  await page.reload();
  await expect(panel.locator(".gc-card-name").first()).toHaveText("Dein Schlüssel");
  expect(errors).toEqual([]);
});

test("the way on leads to the German generator", async ({ page }) => {
  await openAverage(page);
  await expect(page.locator('[data-gc-panel="subject"] .gc-onward')).toHaveAttribute("href", /ki-karteikarten-generator\/$/);
});
