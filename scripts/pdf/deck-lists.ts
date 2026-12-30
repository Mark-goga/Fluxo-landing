// npm run lists:pdf -- /uk/nmt/ukrainska-mova/naholosy/ [more pages…] — with "npm run dev" running,
// saves the printed sheet of each page's whole list to public/assets/lists/ and its digest to
// src/data/tools/deck-list-files.json. The build fails while a list is newer than its PDF.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..", "..");
const INDEX = join(ROOT, "src", "data", "tools", "deck-list-files.json");
const origin = process.env.LISTS_ORIGIN ?? "http://localhost:4321";
const paths = process.argv.slice(2);
if (paths.length === 0) throw new Error("usage: npm run lists:pdf -- <page path> [<page path>…]");

const browser = await chromium.launch();
const page = await browser.newPage();
const drawn = await paths.reduce<Promise<Record<string, string>>>(async (before, path) => {
  const done = await before;
  await page.goto(new URL(path, origin).href, { waitUntil: "networkidle" });
  const list = page.locator("[data-deck-list]");
  const file = await list.getAttribute("data-deck-list");
  const digest = await list.getAttribute("data-digest");
  if (!file || !digest) throw new Error(`${path} has no list`);
  await page.evaluate(async () => {
    document.documentElement.dataset.print = "list";
    await document.fonts.ready;
  });
  const pdf = await page.pdf({
    path: join(ROOT, "public", "assets", "lists", file),
    format: "A4",
    margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" },
    printBackground: true,
    tagged: true,
  });
  console.log(`${file}: ${Math.round(pdf.length / 1024)} KB, ${digest}`);
  return { ...done, [file]: digest };
}, Promise.resolve({}));
await browser.close();

const index = { ...JSON.parse(readFileSync(INDEX, "utf8")), ...drawn };
const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(INDEX, `${JSON.stringify(sorted, null, 2)}\n`);
