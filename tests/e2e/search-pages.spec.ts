// What Google has to find on the pages it sends people to: the history test within the first 2 MB of
// HTML and working from its own data file, the links from every home page, and pictures that load.
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const HISTORY_TEST = "/uk/nmt/istoriia-ukrainy/testy/";
const HOMES = ["/", "/uk/", "/es/", "/de/", "/fr/", "/pl/", "/cs/", "/nl/", "/pt/", "/sv/", "/nb/"];
const question = '[data-quiz-player] [data-qp="question"]';

test("the history test has its heading, FAQ and links in a light page", () => {
  const html = readFileSync(`dist${HISTORY_TEST}index.html`, "utf8");
  expect(Buffer.byteLength(html)).toBeLessThan(300_000);
  expect(html).toContain("<h1");
  expect(html).toContain("Це справжні завдання НМТ?");
  expect(html).toContain("/uk/nmt/istoriia-ukrainy/daty/");
});

test("the history test plays a mock and a topic set, and a reload keeps the set", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(HISTORY_TEST);
  const quiz = page.locator("[data-quiz-player]");
  await expect(quiz.locator(".qp-progress li")).toHaveCount(30);
  await quiz.locator(".qp-option").first().click();
  await expect(quiz.locator('[data-qp="verdict"]')).not.toBeEmpty();

  const picker = page.locator("[data-test-topic-select]");
  const topic = await picker.locator("option").nth(1).getAttribute("value");
  await picker.selectOption(topic ?? "");
  await expect(quiz.locator(".qp-progress li")).toHaveCount(12);

  const asked = await page.locator(question).textContent();
  await page.reload();
  await expect(quiz.locator(".qp-progress li")).toHaveCount(12);
  await expect(page.locator(question)).toHaveText(asked ?? "");
  expect(errors).toEqual([]);
});

test("a topic chosen while the tasks are loading starts once they are here", async ({ page }) => {
  await page.route("**/testy.json", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.goto(HISTORY_TEST);
  await page.locator("[data-test-topic-select]").selectOption({ index: 2 });
  await expect(page.locator("[data-quiz-player] .qp-progress li")).toHaveCount(12);
});

test("the history test says when the tasks did not load", async ({ page }) => {
  await page.route("**/testy.json", (route) => route.abort());
  await page.goto(HISTORY_TEST);
  await expect(page.locator("[data-test-failed]")).toBeVisible();
  await page.unroute("**/testy.json");
  await page.locator("[data-test-failed] button").click();
  await expect(page.locator("[data-test-failed]")).toBeHidden();
  await expect(page.locator("[data-quiz-player] .qp-progress li")).toHaveCount(30);
});

HOMES.forEach((path) => {
  test(`home ${path} links its search pages and downloads only pictures it shows`, async ({ page }) => {
    const pictures: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "image" || /\/assets\/.*\.(png|webp|jpe?g)$/.test(request.url())) pictures.push(request.url());
    });
    await page.goto(path);
    const links = page.locator(".home-links a");
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    const hrefs = await links.evaluateAll((items) => items.map((item) => item.getAttribute("href") ?? ""));
    const answers = await Promise.all(hrefs.map(async (href) => (await page.request.get(href)).status()));
    expect(answers.every((status) => status === 200), hrefs.join(" ")).toBe(true);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForLoadState("load");
    const broken = await page.evaluate(() =>
      Array.from(document.images)
        .filter((image) => image.src.startsWith(window.location.origin) && image.complete && image.naturalWidth === 0)
        .map((image) => image.src),
    );
    expect(broken).toEqual([]);
    expect(pictures.filter((url) => url.endsWith("/hero.png"))).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

const TABLE_PAGES = ["/de/karteikarten/unregelmaessige-verben-englisch/", "/de/karteikarten/englisch-vokabeln/", "/pl/fiszki/slowka-angielskie/", "/es/flashcards/vocabulario-ingles/", "/sv/flashcards/engelska-glosor/", "/fr/fiches/vocabulaire-anglais/", "/pt/flashcards/vocabulario-ingles/", "/cs/karticky/anglicka-slovicka/", "/nl/flashcards/engelse-woordjes/", "/nb/flashcards/engelske-uregelrette-verb/", "/uk/nmt/istoriia-ukrainy/daty/"];

TABLE_PAGES.forEach((path) => {
  test(`the table on ${path} shows all its columns and fits the screen`, async ({ page }) => {
    await page.goto(path);
    const table = page.locator(".dt-table").first();
    const columns = await table.locator("thead th").count();
    expect(columns).toBe(3);
    const cells = table.locator("tbody tr").first().locator("th, td");
    await expect(cells).toHaveCount(columns);
    const boxes = await cells.evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ top, left, width }) => ({ top, left, width })));
    expect(boxes.every(({ width }) => width > 40)).toBe(true);
    expect(new Set(boxes.map(({ left }) => Math.round(left))).size).toBe(columns);
    expect(new Set(boxes.map(({ top }) => Math.round(top))).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});
