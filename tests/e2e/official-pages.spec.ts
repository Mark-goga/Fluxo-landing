// Every page of official tests, opened in a browser: each task's card shows what its data holds
// (the picture of a task shown as printed, or the text with its rows and options), nothing a
// reader should not see (an empty answer grid, raw markup, a formula KaTeX could not draw), every
// picture loaded from the file the data names, nothing wider than the screen, and the answer.
import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { OFFICIAL_EXAMS, officialTaskId } from "../../src/data/official-exams";
import { isTestFile } from "../../src/data/nmt-official/files";
import { officialTestSchema, type OfficialMedia, type OfficialTest } from "../../src/data/nmt-official/schema";
import { answerText } from "../../src/lib/tools/official-tasks";

type Card = {
  id: string;
  scans: number;
  lists: { labels: string[]; groups: boolean }[];
  answer: string;
};
type Expected = { cards: Card[]; media: string[] };

const testsOf = (dataDir: string): OfficialTest[] =>
  readdirSync(join(process.cwd(), dataDir))
    .filter(isTestFile)
    .map((name) => officialTestSchema.parse(JSON.parse(readFileSync(join(process.cwd(), dataDir, name), "utf8"))));

const cardOf = (test: OfficialTest, task: OfficialTest["tasks"][number]): Card => ({
  id: officialTaskId(test, task.number),
  scans: task.scan?.length ?? 0,
  lists:
    task.scan !== undefined
      ? []
      : task.groups
        ? [{ labels: task.rows.map((row) => row.label), groups: true }]
        : [...(task.rows.length ? [{ labels: task.rows.map((row) => row.label), groups: false }] : []), { labels: task.options.map((option) => option.label), groups: false }],
  answer: answerText(task),
});

// The files a picture can come in: the picture itself, or its copy for phones.
const mediaOf = (tests: OfficialTest[]): string[] => {
  const all: OfficialMedia[] = tests.flatMap((item) => [
    ...item.passages.flatMap((passage) => [...passage.media, ...(passage.scan ?? [])]),
    ...item.tasks.flatMap((task) => [...(task.scan ?? []), ...task.media, ...[...task.options, ...task.rows, ...(task.groups ?? []).flat()].flatMap((choice) => (choice.media ? [choice.media] : []))]),
  ]);
  return all.flatMap((media) => [media.src, ...(media.small ? [media.small.src] : [])]);
};

const pages = OFFICIAL_EXAMS.flatMap((exam) => {
  const byPage = new Map<string, OfficialTest[]>();
  testsOf(exam.dataDir).forEach((item) => byPage.set(exam.pageOf(item), [...(byPage.get(exam.pageOf(item)) ?? []), item]));
  return [...byPage].map(([path, tests]) => ({ exam: exam.id, path, expected: { cards: tests.flatMap((item) => item.tasks.map((task) => cardOf(item, task))), media: mediaOf(tests) } satisfies Expected }));
});

// Pictures load when they come near the screen; the check needs all of them now.
const loadAllPictures = async (page: Page) => {
  await page.evaluate(() => document.querySelectorAll("img").forEach((image) => (image.loading = "eager")));
  await page.waitForFunction(() => [...document.images].every((image) => image.complete), undefined, { timeout: 60_000 });
};

// Everything checked inside the page, as one list of what is wrong.
const problemsOn = (page: Page, expected: Expected) =>
  page.evaluate(({ cards, media }) => {
    const problems: string[] = [];
    const RAW = /<\/?(b|i|sup|sub|table|tr|td)\b|&(amp|lt|gt|quot|nbsp);|\\(frac|sqrt|cdot|left|right|mathrm)\b|\$\$/;
    const viewport = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > viewport + 1) problems.push(`the page is ${document.documentElement.scrollWidth}px wide on a ${viewport}px screen`);
    cards.forEach((card) => {
      const node = document.getElementById(card.id);
      if (!node) return problems.push(`${card.id}: no card`);
      const at = (what: string) => problems.push(`${card.id}: ${what}`);
      const scans = node.querySelectorAll("img.of-scan").length;
      if (scans !== card.scans) at(`${scans} pictures of the print, the data has ${card.scans}`);
      const lists = [...node.querySelectorAll(":scope > ul.tl-choices")].map((list) => ({
        labels: [...list.querySelectorAll(":scope > li > b")].map((label) => label.textContent?.trim() ?? ""),
        groups: list.classList.contains("of-groups"),
      }));
      if (JSON.stringify(lists) !== JSON.stringify(card.lists)) at(`lists ${JSON.stringify(lists)}, the data has ${JSON.stringify(card.lists)}`);
      node.querySelectorAll(":scope > ul.tl-choices > li > span").forEach((choice, index) => {
        if (!choice.textContent?.trim() && !choice.querySelector("img")) at(`choice ${index + 1} is empty`);
      });
      node.querySelectorAll("table").forEach((table) => {
        if (![...table.querySelectorAll("td, th")].some((cell) => cell.textContent?.trim() || cell.querySelector("img"))) at("an empty table");
      });
      if (node.querySelector(".katex-error")) at(`a formula KaTeX could not draw: ${node.querySelector(".katex-error")?.textContent}`);
      const text = (node as HTMLElement).innerText;
      const raw = text.match(RAW);
      if (raw) at(`raw markup "${raw[0]}"`);
      const answer = node.querySelector("details.tl-answer > p > b")?.textContent?.trim();
      if (answer !== card.answer) at(`answer "${answer}", the key is "${card.answer}"`);
      const box = node.getBoundingClientRect();
      if (node.scrollWidth > node.clientWidth + 1) {
        const widest = [...node.querySelectorAll<HTMLElement>("*")].reduce<HTMLElement | null>(
          (best, element) => (element.getBoundingClientRect().right > (best?.getBoundingClientRect().right ?? box.right) ? element : best),
          null,
        );
        const what = widest ? `<${widest.tagName.toLowerCase()}> "${(widest.textContent ?? "").trim().slice(0, 40)}"` : "something";
        at(`its content is ${node.scrollWidth}px wide in a ${node.clientWidth}px card: ${what}`);
      }
      node.querySelectorAll("img").forEach((image) => {
        const right = image.getBoundingClientRect().right;
        if (right > box.right + 1) at(`${image.getAttribute("src")} runs ${Math.round(right - box.right)}px out of the card`);
      });
    });
    // The pictures of the tasks: each loaded, a file the data names (the picture or its copy for
    // phones), with its alt text. The sizes of the files are checked on the data (official.test.ts).
    const known = new Set(media);
    document.querySelectorAll<HTMLImageElement>(".of-parts img").forEach((image) => {
      const src = new URL(image.currentSrc || image.getAttribute("src") || "", location.href).pathname;
      if (!image.naturalWidth) return problems.push(`${src}: did not load`);
      if (!known.has(src)) problems.push(`${src}: a picture the data does not name`);
      if (!image.alt.trim()) problems.push(`${src}: no alt text`);
    });
    return problems;
  }, expected);

pages.forEach(({ exam, path, expected }) => {
  test(`${exam} ${path}`, async ({ page }) => {
    const failures: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") failures.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => failures.push(`page error: ${error.message}`));
    page.on("response", (response) => {
      if (response.status() >= 400 && new URL(response.url()).origin === new URL(page.url() || response.url()).origin) failures.push(`${response.status()} ${response.url()}`);
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await loadAllPictures(page);
    expect([...failures, ...(await problemsOn(page, expected))]).toEqual([]);
  });
});
