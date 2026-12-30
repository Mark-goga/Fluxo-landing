// Every page with a deck (the NMT decks and the irregular verbs decks of each language) and every
// generator page, opened in a browser as a visitor uses them: the page draws without a console
// error or a horizontal scroll, a flashcard turns over and moves on, the test takes an answer and
// says whether it was right, the table search finds a row, and a generator's sample cards and test
// work before anything is generated. The pages are found in dist/, so a
// new deck or language is covered without touching this file.
import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const DIST = join(process.cwd(), "dist");

test.setTimeout(45_000);

const htmlFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? htmlFiles(path) : name === "index.html" ? [path] : [];
  });

const pagesWith = (marker: string) =>
  htmlFiles(DIST)
    .filter((file) => readFileSync(file, "utf8").includes(marker))
    .map((file) => `/${relative(DIST, file).replace(/index\.html$/, "")}`)
    .sort();

const generatorPages = pagesWith("data-gt-make");
const deckPages = pagesWith('data-fs="card"').filter((path) => !generatorPages.includes(path));

const openClean = async (page: Page, path: string) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/clarity|googletagmanager|termly|Failed to load resource/i.test(message.text())) errors.push(message.text());
  });
  await page.goto(path);
  await expect(page.locator("h1")).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, "page wider than the screen").toBeLessThanOrEqual(1);
  return errors;
};

test("dist has the deck and generator pages", () => {
  expect(deckPages.length).toBeGreaterThan(20);
  expect(generatorPages.length).toBeGreaterThanOrEqual(7);
});

for (const path of deckPages) {
  test(`deck ${path}`, async ({ page }) => {
    const errors = await openClean(page, path);

    const stage = page.locator("[data-card-player]").first();
    const card = stage.locator('[data-fs="card"]');
    await card.scrollIntoViewIfNeeded();
    await expect(stage.locator('[data-fs="front"]')).not.toBeEmpty();
    await card.click();
    await expect(card).toHaveClass(/is-flipped/);
    await expect(stage.locator('[data-fs="back"]')).not.toBeEmpty();
    const before = await stage.locator('[data-fs="index"]').textContent();
    await stage.locator('[data-fs="remember"]').click();
    await expect(stage.locator('[data-fs="index"]')).not.toHaveText(before ?? "");

    const quiz = page.locator("[data-quiz-player]").first();
    await quiz.scrollIntoViewIfNeeded();
    const option = quiz.locator(".qp-option").first();
    await expect(option).toBeVisible();
    await option.click();
    const check = quiz.locator('[data-qp="check"]');
    if (await check.isVisible()) await check.click();
    await expect(quiz.locator('[data-qp="next"]')).toBeVisible();
    await expect(quiz.locator('[data-qp="verdict"]')).not.toBeEmpty();

    const search = page.locator("[data-sd-search-input], input[type=search]").first();
    if (await search.count()) {
      const firstCell = (await page.locator("table tbody tr td").first().textContent())?.trim() ?? "";
      const term = firstCell.split(/[\s,(]/)[0].slice(0, 6);
      if (term) {
        await search.fill(term);
        await expect(page.locator("table tbody tr:visible").first()).toBeVisible();
      }
    }

    expect(errors, errors.join("\n")).toEqual([]);
  });
}

for (const path of pagesWith("data-deck-list=")) {
  test(`whole list ${path}`, async ({ page, request }) => {
    const errors = await openClean(page, path);
    const list = page.locator("[data-deck-list]");
    await page.evaluate(() => {
      window.print = () => undefined;
    });
    await list.locator("[data-deck-list-print]").click();
    await page.emulateMedia({ media: "print" });
    await expect(list.locator("li").last()).toBeVisible();
    await expect(page.locator("h1")).toBeHidden();
    await expect(page.locator("[data-quiz-player]")).toBeHidden();
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator("h1")).toBeVisible();

    const pdf = await request.get(await list.locator("a[download]").evaluate((link: HTMLAnchorElement) => link.href));
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()["content-type"]).toBe("application/pdf");
    expect(errors, errors.join("\n")).toEqual([]);
  });
}

for (const path of generatorPages) {
  test(`generator ${path}`, async ({ page }) => {
    const errors = await openClean(page, path);
    const text = page.locator("textarea").first();
    await text.scrollIntoViewIfNeeded();
    await expect(text).toBeVisible();

    await page.locator('[data-gt-tab="flashcards"]').click();
    const cards = page.locator('[data-gt-panel="flashcards"]');
    await expect(cards).toBeVisible();
    await cards.locator('[data-fs="card"]').click();
    await expect(cards.locator('[data-fs="card"]')).toHaveClass(/is-flipped/);

    await page.locator('[data-gt-tab="quiz"]').click();
    const quiz = page.locator('[data-gt-panel="quiz"]');
    await expect(quiz).toBeVisible();
    await quiz.locator(".qp-option").first().click();
    const check = quiz.locator('[data-qp="check"]');
    if (await check.isVisible()) await check.click();
    await expect(quiz.locator('[data-qp="next"]')).toBeVisible();
    expect(errors, errors.join("\n")).toEqual([]);
  });
}
