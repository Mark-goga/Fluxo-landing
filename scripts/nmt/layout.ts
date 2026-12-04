// A PDF page as positioned pieces: poppler's `pdftohtml -xml` gives every text run and every
// picture with its page and coordinates, which is all the task parser needs.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type TextPiece = { kind: "text"; page: number; top: number; left: number; width: number; height: number; text: string };
export type ImagePiece = { kind: "image"; page: number; top: number; left: number; width: number; height: number; file: string };
export type Piece = TextPiece | ImagePiece;

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };

const decode = (text: string): string =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/&(amp|lt|gt|quot|apos|#39);/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)));

const attributes = (raw: string): Record<string, string> =>
  Object.fromEntries(Array.from(raw.matchAll(/(\w+)="([^"]*)"/g), (match) => [match[1] ?? "", match[2] ?? ""]));

const number = (value: string | undefined): number => Number(value ?? 0);

export const parseLayoutXml = (xml: string, imageDir: string): Piece[] => {
  const pieces: Piece[] = [];
  const pages = xml.split(/<page number="/).slice(1);
  for (const chunk of pages) {
    const page = Number.parseInt(chunk, 10);
    for (const match of chunk.matchAll(/<image ([^>]*)\/>|<text ([^>]*)>([\s\S]*?)<\/text>/g)) {
      if (match[1]) {
        const a = attributes(match[1]);
        const file = (a.src ?? "").split("/").at(-1) ?? "";
        pieces.push({ kind: "image", page, top: number(a.top), left: number(a.left), width: number(a.width), height: number(a.height), file: join(imageDir, file) });
      } else {
        const a = attributes(match[2] ?? "");
        const text = decode(match[3] ?? "").replace(/\s+/g, " ");
        if (text.trim()) pieces.push({ kind: "text", page, top: number(a.top), left: number(a.left), width: number(a.width), height: number(a.height), text });
      }
    }
  }
  return pieces;
};

// Some passages are set word by word without space characters, so the XML glues them
// ("ВоєннідіїміжМосковською"). pdftotext measures the gaps and puts the spaces back; a glued
// piece takes its spacing from there.
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const respace = (pieces: Piece[], plain: string): Piece[] => {
  const flat = plain.replace(/\s+/g, " ");
  // A capital right after a small letter is a word boundary in Ukrainian text.
  const split = (text: string) => text.replace(/([а-яіїєґ])([А-ЯІЇЄҐ])/gu, "$1 $2");
  return pieces.map((piece) => {
    if (piece.kind !== "text") return piece;
    const text = piece.text.trim();
    const spaces = (text.match(/ /g) ?? []).length;
    if (text.length < 16 || spaces / text.length > 0.06) return { ...piece, text: split(piece.text) };
    const pattern = new RegExp(Array.from(text.replace(/\s+/g, ""), escapeRegExp).join("\\s*"), "u");
    const found = flat.match(pattern)?.[0];
    return { ...piece, text: split(found && found !== text ? found : piece.text) };
  });
};

// `pages` reads one subject out of a whole report (both ends included).
export const readLayout = (pdf: string, workDir: string, pages?: [number, number]): Piece[] => {
  mkdirSync(workDir, { recursive: true });
  const base = join(workDir, "page");
  const range = pages ? ["-f", String(pages[0]), "-l", String(pages[1])] : [];
  execFileSync("pdftohtml", ["-xml", "-q", "-nodrm", "-fmt", "png", ...range, pdf, base]);
  const plain = execFileSync("pdftotext", ["-raw", ...range, pdf, "-"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return respace(parseLayoutXml(readFileSync(`${base}.xml`, "utf8"), workDir), plain);
};
