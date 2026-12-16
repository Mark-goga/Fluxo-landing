// Reads one official test: the PDF's layout, the scanner's structure of it, and the tasks read off
// a picture by hand (fixes/pictured.json).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { cachedPdf, CACHE, ROOT } from "./download";
import { readLayout, readPageSizes, type Piece } from "./layout";
import { OCR_LANGUAGES, ocrPage, rasterPages } from "./ocr";
import { scanTasks, type ScannedTest } from "./scan-tasks";
import { slugOf, type OfficialSource } from "./sources";

const picturedSchema = z.record(
  z.string(),
  z.array(
    z.object({
      number: z.number().int().positive(),
      page: z.number().int().positive(),
      passageTop: z.number(),
      top: z.number(),
      bottom: z.number(),
      key: z.string().min(1),
      values: z.array(z.number()),
      failedColumn: z.boolean(),
    }),
  ),
);

const pictured = picturedSchema.parse(JSON.parse(readFileSync(join(ROOT, "scripts/nmt/fixes/pictured.json"), "utf8")));

export const scanWorkDir = (source: OfficialSource) => join(CACHE, `${slugOf(source)}-scan`);

export const scanSource = async (source: OfficialSource): Promise<{ pdf: string; pieces: Piece[]; scanned: ScannedTest }> => {
  const pdf = await cachedPdf(source.file);
  const workDir = scanWorkDir(source);
  const layout = readLayout(pdf, workDir, source.pages);
  // A page printed as one picture is read with OCR in the language tests (ocr.ts); the picture
  // itself then goes, as the text it holds is on the page now.
  const language = OCR_LANGUAGES[source.subject];
  // A page whose task was cut out by hand (fixes/pictured.json) keeps that reading.
  const byHand = new Set((pictured[slugOf(source)] ?? []).map((picture) => picture.page));
  const raster = language ? rasterPages(layout, readPageSizes(workDir)).filter((page) => !byHand.has(page)) : [];
  const sizes = readPageSizes(workDir);
  // Only a page of questions is read so: two task numbers or more at its margin. A page of
  // advertisements in frames stays the picture it is.
  const read = raster
    .map((page) => {
      const size = sizes.get(page);
      return { page, pieces: size && language ? ocrPage(pdf, page, workDir, size, language, slugOf(source)) : [] };
    })
    .filter(({ pieces }) => pieces.filter((piece) => /^\d{1,2}$/.test(piece.text) && piece.runs?.[0]?.bold).length >= 2);
  const replaced = new Set(read.map(({ page }) => page));
  // The page's text goes into the reading order where the page is: after the text of the pages
  // before it, before the text of the pages after it.
  const placed = read.flatMap(({ page, pieces: own }) => {
    const before = Math.max(-1, ...layout.flatMap((piece) => (piece.kind === "text" && piece.page < page ? [piece.order ?? -1] : [])));
    return own.map((piece, index) => ({ ...piece, order: before + (index + 1) / (own.length + 1) }));
  });
  const pieces = [...layout.filter((piece) => !(piece.kind === "image" && replaced.has(piece.page))), ...placed];
  return { pdf, pieces, scanned: scanTasks(pieces, source.script, pictured[slugOf(source)] ?? []) };
};
