// A PDF page as positioned pieces: poppler's `pdftohtml -xml` gives every text run and every
// picture with its page and coordinates, which is all the task parser needs.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// `runs` keep the piece's bold and italic parts as pdftohtml marks them (<b>, <i>); `font` is the
// family of its font, without the subset prefix ("SymbolMT", "CenturySchoolbook"). `tex` marks a
// piece put together from several (a fraction, fractions.ts) whose text is LaTeX.
export type TextRun = { text: string; bold: boolean; italic: boolean };
export type TextPiece = { kind: "text"; page: number; top: number; left: number; width: number; height: number; text: string; runs?: TextRun[]; font?: string; order?: number; tex?: string };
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

// The parts of a piece's markup set in bold or italic: "<b>A</b> have a snack" is a bold "A" and
// a plain " have a snack".
export const readRuns = (raw: string): TextRun[] => {
  const runs: TextRun[] = [];
  let bold = false;
  let italic = false;
  for (const token of raw.split(/(<\/?[bi]>)/)) {
    if (token === "<b>" || token === "</b>") bold = token === "<b>";
    else if (token === "<i>" || token === "</i>") italic = token === "<i>";
    else {
      const text = decode(token).replace(/\s+/g, " ");
      if (text) runs.push({ text, bold, italic });
    }
  }
  return runs;
};

const fontFamilies = (xml: string): Map<string, string> =>
  new Map(Array.from(xml.matchAll(/<fontspec id="(\d+)"[^>]*family="([^"]*)"/g), (match) => [match[1] ?? "", (match[2] ?? "").replace(/^[A-Z]{6}\+/, "")]));

// Fonts that keep their signs in the private use area: Symbol at U+F000 + its own code (U+F03D is
// "="), and the booklets' math font, which sets π at U+F010. Only signs whose reading is certain are
// named; the parts of a tall bracket and the like stay unreadable, so their task is shown as printed.
const SYMBOL_SIGNS: Record<number, string> = {
  0x28: "(", 0x29: ")", 0x2b: "+", 0x2d: "−", 0x3c: "<", 0x3d: "=", 0x3e: ">", 0x70: "π", 0x61: "α", 0x62: "β", 0x67: "γ", 0x6a: "φ",
  0xa2: "′", 0xa5: "∞", 0xb0: "°", 0xb1: "±", 0xb9: "≠", 0xa3: "≤", 0xb3: "≥", 0xb4: "×", 0xd0: "∠", 0xd7: "·", 0xae: "→",
};
const PRIVATE_SIGNS: Record<string, Record<number, string>> = { CenturySchoolbook: { 0xf010: "π" } };
const readable = (text: string, font: string | undefined): string =>
  text.replace(/[\uF000-\uF0FF]/gu, (char) => {
    const code = char.codePointAt(0) ?? 0;
    const sign = /Symbol/i.test(font ?? "") ? SYMBOL_SIGNS[code - 0xf000] : PRIVATE_SIGNS[font ?? ""]?.[code];
    return sign ?? char;
  });

export const parseLayoutXml = (xml: string, imageDir: string): Piece[] => {
  const pieces: Piece[] = [];
  const fonts = fontFamilies(xml);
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
        const font = fonts.get(a.font ?? "");
        const text = readable(decode(match[3] ?? "").replace(/\s+/g, " "), font);
        const runs = readRuns(match[3] ?? "").map((run) => ({ ...run, text: readable(run.text, font) }));
        if (text.trim())
          pieces.push({ kind: "text", page, top: number(a.top), left: number(a.left), width: number(a.width), height: number(a.height), text, runs, order: pieces.length, ...(font ? { font } : {}) });
      }
    }
  }
  return pieces;
};

// Some passages are set word by word without space characters, so the XML glues them
// ("ВоєннідіїміжМосковською", and across pieces: "частинок" "1" "і" "2"). pdftotext measures the
// gaps and puts the spaces back: a glued line takes its spacing from there, piece by piece and
// run by run, since the rich text is built from the runs.
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// `text` with the spaces of `spaced` from `at` on (the same characters, more spaces): the new text
// and where in `spaced` it ends.
// `allow` says where a space may go: anywhere, only before the text, or nowhere. A piece that has
// its own spacing ("12" in a table of keys, which pdftotext reads "1 2") keeps it.
// `close`: a space between two letters that `spaced` does not have goes ("con vivir" for the
// printed "convivir"); one by a sign or at either end, the joint with the next piece, stays.
export const followSpacing = (text: string, spaced: string, at: number, allow: "all" | "start" | "none" = "all", close = false): { text: string; at: number } =>
  Array.from(text).reduce(
    (state, char, index, chars) => {
      if (/\s/u.test(char)) {
        const inSpaced = /\s/u.test(spaced[state.at] ?? "");
        const next = chars.slice(index).find((rest) => !/\s/u.test(rest)) ?? "";
        const inWord = close && /\p{L}$/u.test(state.text) && /^\p{L}/u.test(next);
        return { text: inSpaced || !inWord ? state.text + char : state.text, at: inSpaced ? state.at + 1 : state.at };
      }
      const gap = spaced.slice(state.at).match(/^\s*/u)?.[0] ?? "";
      const space = gap && !/\s$/u.test(state.text) && (allow === "all" || (allow === "start" && state.text === "")) ? " " : "";
      return { text: state.text + space + char, at: state.at + gap.length + 1 };
    },
    { text: "", at },
  );

const GLUED_SHARE = 0.06;
// Shorter glued text ("правильнелишеІ") is spaced too: a word that has no spaces in pdftotext
// either stays as it is.
const GLUED_LENGTH = 8;
// Two pieces meet when the gap between them is under this share of their height.
const MEET_GAP = 0.5;
// How much of pdftotext's text around a match shows whether it is spaced itself.
const REFERENCE_REACH = 40;
const REFERENCE_LENGTH = 20;
// Text with a space to every eight characters or more is spaced as words are.
const SPACED_SHARE = 0.12;
const SPLIT_LENGTH = 16;

export const respace = (pieces: Piece[], plain: string): Piece[] => {
  // pdftotext keeps a font's control characters (a bell before "Частинка"): they are no text.
  const flat = plain.replace(/[\u0000-\u0008\u000E-\u001F\u007F]/gu, " ").replace(/\s+/g, " ");
  // A capital right after a small letter is a word boundary in Ukrainian text.
  const split = (text: string) => text.replace(/([а-яіїєґ])([А-ЯІЇЄҐ])/gu, "$1 $2");
  const texts = pieces.filter((piece): piece is TextPiece => piece.kind === "text");
  const sameLine = (a: TextPiece, b: TextPiece) => a.page === b.page && Math.abs(a.top + a.height / 2 - (b.top + b.height / 2)) < Math.min(a.height, b.height) / 2;
  const byPage = texts.reduce((pages, piece) => pages.set(piece.page, [...(pages.get(piece.page) ?? []), piece]), new Map<number, TextPiece[]>());
  const lines = [...byPage.values()].flatMap((onPage) =>
    onPage.reduce<TextPiece[][]>((all, piece) => {
      const line = all.find((candidate) => candidate.some((other) => sameLine(other, piece)));
      if (line) line.push(piece);
      else all.push([piece]);
      return all;
    }, []),
  );
  const respaced = new Map<TextPiece, TextPiece>();
  // The pieces in order, spaced as `flat` has their characters; false where it has them nowhere.
  const glued = (piece: TextPiece) => {
    const bare = piece.text.replace(/\s+/g, "");
    return bare.length >= GLUED_LENGTH && (piece.text.trim().match(/\s+/g) ?? []).length / bare.length <= GLUED_SHARE;
  };
  // Two pieces of one size and baseline that meet without a space ("Частинка" "1" "– акцептор"):
  // pdftotext knows whether a space is there. A sub- or superscript is smaller or set off.
  const sameSize = (piece: TextPiece, next: TextPiece) => Math.abs(piece.top - next.top) <= 3 && Math.min(piece.height, next.height) >= 0.85 * Math.max(piece.height, next.height);
  const meetGlued = (ordered: TextPiece[]) =>
    ordered.some((piece, index) => {
      const next = ordered[index + 1];
      return !!next && !/\s$/u.test(piece.text) && !/^\s/u.test(next.text) && sameSize(piece, next) && next.left - (piece.left + piece.width) <= MEET_GAP * Math.min(piece.height, next.height);
    });
  // A short piece split once inside a word ("con vivir", "español a"): whether pdftotext has it
  // whole shows on its line ("D convivir"), since "con vivir" is printed elsewhere too. pdftotext glues longer runs of words too ("Чавун українах",
  // geography 2026 demo), so a piece of several words keeps its spaces.
  const splitInside = (piece: TextPiece) => {
    const trimmed = piece.text.trim();
    return (trimmed.match(/\s+/gu) ?? []).length === 1 && trimmed.length <= SPLIT_LENGTH && /\p{L}\s+\p{L}/u.test(trimmed);
  };
  const spaceAll = (ordered: TextPiece[]): boolean => {
    if (!ordered.some(glued) && !meetGlued(ordered) && !ordered.some(splitInside)) return true;
    const bare = ordered.map((piece) => piece.text).join("").replace(/\s+/g, "");
    // The same characters set otherwise elsewhere in the PDF ("2" "1", the subscripts of a line)
    // leave nothing to follow.
    const found = new Set(Array.from(flat.matchAll(new RegExp(Array.from(bare, escapeRegExp).join("\\s*"), "gu")), (match) => match[0]));
    const [spaced] = [...found];
    if (found.size !== 1 || !spaced || spaced.replace(/\s+/g, "").length !== bare.length) return false;
    // pdftotext glues some lines too ("Хижірослиникомпенсують", biology 2023-2): text glued around
    // the match is no spacing to follow.
    // A short match (one word) is judged with the text around it.
    const at = flat.indexOf(spaced);
    const reference = bare.length >= REFERENCE_LENGTH ? spaced : flat.slice(Math.max(0, at - REFERENCE_REACH), at + spaced.length + REFERENCE_REACH);
    const share = (reference.match(/\s/gu) ?? []).length / Math.max(1, reference.replace(/\s+/gu, "").length);
    if (share <= GLUED_SHARE) return false;
    const around = flat.slice(Math.max(0, at - REFERENCE_REACH), at + spaced.length + REFERENCE_REACH);
    const spacedAround = (around.match(/\s/gu) ?? []).length / Math.max(1, around.replace(/\s+/gu, "").length) >= SPACED_SHARE;
    // A space before a piece only where it meets one of its own size: pdftotext sets one before
    // and after a sub- or superscript ("n(H + )"), which the formula does not have.
    ordered.reduce((at, piece, position) => {
      const inside = glued(piece);
      const previous = ordered[position - 1];
      const start = previous && sameSize(previous, piece) ? "start" : "none";
      const close = spacedAround && splitInside(piece);
      const text = followSpacing(piece.text, spaced, at, inside ? "all" : start, close);
      const runs = piece.runs?.reduce<{ runs: TextRun[]; at: number }>(
        (state, run, index) => {
          const next = followSpacing(run.text, spaced, state.at, inside ? "all" : index === 0 ? start : "none", close);
          return { runs: [...state.runs, { ...run, text: next.text }], at: next.at };
        },
        { runs: [], at },
      );
      respaced.set(piece, { ...piece, text: text.text, ...(runs ? { runs: runs.runs } : {}) });
      return text.at;
    }, 0);
    return true;
  };
  // A line whole first; a line pdftotext reads in another order (a subscript, a formula set
  // apart) piece by piece.
  lines.forEach((line) => {
    const ordered = [...line].sort((a, b) => a.left - b.left);
    if (!spaceAll(ordered)) ordered.filter(glued).forEach((piece) => spaceAll([piece]));
  });
  return pieces.map((piece) => {
    if (piece.kind !== "text") return piece;
    const spaced = respaced.get(piece) ?? piece;
    return { ...spaced, text: split(spaced.text) };
  });
};

export type PageSize = { width: number; height: number };

// The size of every page in the layout's own units, which `readLayout` leaves in `workDir`.
export const readPageSizes = (workDir: string): Map<number, PageSize> => {
  const xml = readFileSync(join(workDir, "page.xml"), "utf8");
  return new Map(
    Array.from(xml.matchAll(/<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)"/g), (match) => [
      Number(match[1]),
      { height: Number(match[2]), width: Number(match[3]) },
    ]),
  );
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
