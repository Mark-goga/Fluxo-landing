// Some booklets of the language tests print a page as one scanned picture (the questions of a
// reading task, a page of advertisements): the PDF has no text there. Such a page is read with
// Tesseract into the same positioned pieces pdftohtml gives (layout.ts), so the rest of the
// import treats it like any other page. The language models live in scripts/nmt/.cache/tessdata
// (tessdata_best: eng, deu, fra, spa). What Tesseract misreads is corrected by hand in
// fixes/ocr.json ("Erist" → "Er ist"), read off the page picture.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { CACHE, ROOT } from "./download";
import type { PageSize, Piece, TextPiece } from "./layout";

const TESSDATA = join(CACHE, "tessdata");
const DPI = 300;

export const OCR_LANGUAGES: Record<string, string> = { english: "eng", german: "deu", french: "fra", spanish: "spa" };

const correctionsSchema = z.record(z.string(), z.record(z.string(), z.string()));
const corrections = (slug: string): [string, string][] => {
  const file = join(ROOT, "scripts", "nmt", "fixes", "ocr.json");
  return existsSync(file) ? Object.entries(correctionsSchema.parse(JSON.parse(readFileSync(file, "utf8")))[slug] ?? {}) : [];
};

// A page with no text of its own and a picture over most of it.
export const rasterPages = (pieces: Piece[], sizes: Map<number, PageSize>): number[] =>
  [...sizes.entries()]
    .filter(([page, size]) => {
      const own = pieces.filter((piece) => piece.page === page);
      const text = own.filter((piece) => piece.kind === "text").reduce((sum, piece) => sum + (piece.kind === "text" ? piece.text.trim().length : 0), 0);
      const covered = own.some((piece) => piece.kind === "image" && piece.width * piece.height > size.width * size.height * 0.4);
      return text < 40 && covered;
    })
    .map(([page]) => page);

type Word = { block: number; paragraph: number; line: number; left: number; top: number; width: number; height: number; text: string };

const readWords = (tsv: string): Word[] =>
  tsv
    .split("\n")
    .slice(1)
    .map((row) => row.split("\t"))
    .filter((cells) => cells[0] === "5" && (cells[11] ?? "").trim())
    .map((cells) => ({
      block: Number(cells[2]),
      paragraph: Number(cells[3]),
      line: Number(cells[4]),
      left: Number(cells[6]),
      top: Number(cells[7]),
      width: Number(cells[8]),
      height: Number(cells[9]),
      text: (cells[11] ?? "").trim(),
    }));

// A label set before its line ("6" before a question, "A" before an option) is a piece of its
// own, in bold as the booklets print it, so the task parser finds it the way it does on a page
// with text.
const LABEL = /^(\d{1,2}|[A-H])\.?$/u;

const piecesOfLine = (words: Word[], page: number, scale: number): TextPiece[] => {
  const height = Math.max(...words.map((word) => word.height));
  // A gap wider than two line heights opens a new column.
  const groups = words.reduce<Word[][]>((all, word, index) => {
    const previous = words[index - 1];
    const last = all.at(-1);
    if (last && previous && word.left - (previous.left + previous.width) < height * 2 && !(index === 1 && LABEL.test(previous.text))) last.push(word);
    else all.push([word]);
    return all;
  }, []);
  return groups.map((group) => {
    const left = Math.min(...group.map((word) => word.left));
    const right = Math.max(...group.map((word) => word.left + word.width));
    const top = Math.min(...group.map((word) => word.top));
    const text = group.map((word) => word.text).join(" ");
    const bold = group.length === 1 && LABEL.test(text);
    return {
      kind: "text",
      page,
      top: top * scale - height * scale * 0.15,
      left: left * scale,
      width: (right - left) * scale,
      height: height * scale * 1.3,
      text,
      runs: [{ text, bold, italic: false }],
      font: "OCR",
    };
  });
};

export const ocrPage = (pdf: string, page: number, workDir: string, size: PageSize, language: string, slug: string): TextPiece[] => {
  const base = join(workDir, `ocr-${page}`);
  const tsvFile = `${base}-${language}.tsv`;
  if (!existsSync(tsvFile)) {
    if (!existsSync(`${base}.png`)) execFileSync("pdftoppm", ["-r", String(DPI), "-f", String(page), "-l", String(page), "-singlefile", "-png", pdf, base]);
    const tsv = execFileSync("tesseract", [`${base}.png`, "-", "-l", language, "--psm", "4", "-c", "tessedit_create_tsv=1"], {
      encoding: "utf8",
      env: { ...process.env, TESSDATA_PREFIX: TESSDATA },
      stdio: ["ignore", "pipe", "ignore"],
    });
    writeFileSync(tsvFile, tsv);
  }
  const fixes = corrections(slug);
  const words = readWords(readFileSync(tsvFile, "utf8")).map((word) => ({ ...word, text: fixes.reduce((text, [wrong, right]) => (text === wrong ? right : text), word.text) }));
  // The PNG's width sits in its header (bytes 16–19); the layout's units are that width scaled.
  const scale = size.width / readFileSync(`${base}.png`).readUInt32BE(16);
  const lines = [...new Set(words.map((word) => `${word.block}.${word.paragraph}.${word.line}`))].map((key) => words.filter((word) => `${word.block}.${word.paragraph}.${word.line}` === key));
  return lines.flatMap((line) => piecesOfLine(line, page, scale));
};
