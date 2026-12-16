// Text of the official tasks as printed, with the marks that carry meaning: a bold letter (the
// stressed vowel in "фенОмен", the sound in "[з]"), italics (a variable in "y = x²"), and raised
// or lowered characters (x², log₈200, H₂SO₄). The result is HTML with only <b>, <i>, <sup> and
// <sub>; everything else is escaped (src/data/nmt-official/rich-text.ts, which the schema checks).
import { joinBroken, knownWord, type Line } from "./parse-tasks";
import { escapeText, plainText } from "../../src/data/nmt-official/rich-text";
import type { TextPiece, TextRun } from "./layout";

export { plainText };

const runsOf = (piece: TextPiece): TextRun[] => piece.runs ?? [{ text: piece.text, bold: false, italic: false }];

// A piece set partly in bold ("<b>A</b> have a snack") becomes one piece per run, so a bold
// option letter stands alone the way the task parser expects a label. A run's width is its share
// of the piece's letters.
// Typographic ligatures ("ﬁ", "ﬂ") are the letters they join.
const LIGATURES: Record<string, string> = { "\uFB00": "ff", "\uFB01": "fi", "\uFB02": "fl", "\uFB03": "ffi", "\uFB04": "ffl", "\uFB05": "st", "\uFB06": "st" };
const unligature = (text: string) => text.replace(/[\uFB00-\uFB06]/g, (char) => LIGATURES[char] ?? char);

export const splitRuns = (pieces: TextPiece[]): TextPiece[] =>
  pieces.flatMap((original) => {
    const piece = { ...original, text: unligature(original.text), runs: runsOf(original).map((run) => ({ ...run, text: unligature(run.text) })) };
    const runs = runsOf(piece);
    if (runs.length < 2) return [piece];
    const total = runs.reduce((sum, run) => sum + run.text.length, 0) || 1;
    let left = piece.left;
    return runs.map((run) => {
      const width = (piece.width * run.text.length) / total;
      const part: TextPiece = { ...piece, left, width, text: run.text, runs: [run] };
      left += width;
      return part;
    });
  });

const middleOf = (piece: TextPiece) => piece.top + piece.height / 2;
const bottomOf = (piece: { top: number; height: number }) => piece.top + piece.height;

// Pieces whose heights overlap by half of the smaller one are a line: an index set a few points
// above or below its line still belongs to it, while two lines of text never overlap.
// A line keeps the span of the tallest piece it started from, so lines never chain into each
// other through pieces set a little high or low.
export const richLines = (pieces: TextPiece[]): Line[] => {
  const lines: { page: number; seedTop: number; seedBottom: number; pieces: TextPiece[] }[] = [];
  const sorted = [...pieces].sort((a, b) => a.page - b.page || b.height - a.height || a.top - b.top);
  for (const piece of sorted) {
    const line = lines
      .filter((other) => other.page === piece.page)
      .map((other) => ({ other, overlap: Math.min(other.seedBottom, bottomOf(piece)) - Math.max(other.seedTop, piece.top) }))
      .filter(({ other, overlap }) => overlap >= Math.min(piece.height, other.seedBottom - other.seedTop) * 0.5)
      .sort((a, b) => b.overlap - a.overlap)[0]?.other;
    if (line) line.pieces.push(piece);
    else lines.push({ page: piece.page, seedTop: piece.top, seedBottom: bottomOf(piece), pieces: [piece] });
  }
  return lines
    .map((line) => {
      const top = Math.min(...line.pieces.map((piece) => piece.top));
      const bottom = Math.max(...line.pieces.map(bottomOf));
      return { page: line.page, top, middle: (top + bottom) / 2, pieces: line.pieces.sort((a, b) => a.left - b.left) };
    })
    .sort((a, b) => a.page - b.page || a.top - b.top);
};

// The line's own type: the tallest piece with two letters or more. A fraction (fractions.ts) is
// taller than its line and sets no type.
const baseOf = (pieces: TextPiece[]) => {
  const plain = pieces.filter((piece) => !piece.tex);
  const words = plain.filter((piece) => piece.text.trim().length >= 2);
  const base = [...(words.length ? words : plain.length ? plain : pieces)].sort((a, b) => b.height - a.height)[0];
  return base ? { height: base.height, middle: middleOf(base) } : { height: 0, middle: 0 };
};

export type Script = "sup" | "sub" | undefined;

export const scriptOf = (piece: TextPiece, base: { height: number; middle: number }): Script => {
  // A shape read off the page marks a sentence; it is never raised or lowered.
  if (/^[△○□◇⏢]$/u.test(piece.text.trim())) return undefined;
  if (piece.height >= base.height * 0.8) return undefined;
  const middle = middleOf(piece);
  if (middle < base.middle - base.height * 0.12) return "sup";
  if (middle > base.middle + base.height * 0.08) return "sub";
  return undefined;
};

type Segment = { text: string; bold: boolean; italic: boolean; script: Script; tex?: boolean };

const wrap = (segment: Segment) => {
  if (segment.tex) return segment.text;
  const lead = segment.text.match(/^\s*/)?.[0] ?? "";
  const trail = segment.text.match(/\s*$/)?.[0] ?? "";
  const core = escapeText(segment.text.trim());
  if (!core) return segment.text;
  let html = core;
  if (segment.italic) html = `<i>${html}</i>`;
  if (segment.bold) html = `<b>${html}</b>`;
  if (segment.script) html = `<${segment.script}>${html}</${segment.script}>`;
  return `${lead}${html}${trail}`;
};

const sameStyle = (a: Segment, b: Segment) => !a.tex && !b.tex && a.bold === b.bold && a.italic === b.italic && a.script === b.script;

// One line of pieces as rich text. Pieces set close together are one word ("фен" + bold "о" +
// "мен"); a gap of a quarter of the type's height is a space.
export const richJoin = (pieces: TextPiece[]): string => {
  const sorted = [...pieces].sort((a, b) => a.left - b.left);
  const base = baseOf(sorted);
  const segments: Segment[] = [];
  sorted.forEach((piece, index) => {
    const previous = sorted[index - 1];
    const script = scriptOf(piece, base);
    const gap = previous ? piece.left - (previous.left + previous.width) : 0;
    const spaced = previous && !/\s$/.test(previous.text) && !/^\s/.test(piece.text) && gap > base.height * 0.25;
    if (piece.tex) {
      segments.push({ text: `${spaced ? " " : ""}<tex>${escapeText(piece.tex)}</tex>`, bold: false, italic: false, script: undefined, tex: true });
      return;
    }
    runsOf(piece).forEach((run, runIndex) => {
      const text = `${spaced && runIndex === 0 ? " " : ""}${run.text}`;
      const segment: Segment = { text, bold: run.bold, italic: run.italic, script };
      const last = segments.at(-1);
      if (last && sameStyle(last, segment)) last.text += segment.text;
      else segments.push(segment);
    });
  });
  return segments
    .map(wrap)
    .join("")
    .replace(/\s+/g, " ")
    .replace(/<\/(b|i)> ?<\1>/g, (match) => (match.includes(" ") ? " " : ""))
    .trim();
};

// A field set wholly in bold or italic is the booklet's design, not an emphasis.
export const withoutWholeStyle = (rich: string) => {
  const whole = rich.match(/^<(b|i)>([\s\S]*)<\/\1>$/);
  const tag = whole?.[1] ?? "";
  const inner = whole?.[2] ?? "";
  return whole && !inner.includes(`<${tag}>`) && !inner.includes(`</${tag}>`) ? inner : rich;
};

// An option or row label stands where a label is printed: in bold, or first on its line, or after
// a gap that opens a column. A raised "2" inside a formula is never one.
export const labelAt = (piece: TextPiece, line: Line): boolean => {
  const base = baseOf(line.pieces);
  if (scriptOf(piece, base)) return false;
  if (runsOf(piece).every((run) => run.bold)) return true;
  const index = line.pieces.indexOf(piece);
  const previous = line.pieces[index - 1];
  return !previous || piece.left - (previous.left + previous.width) > 20;
};

// Bold or italic that runs on over a line break is one stretch: "</i> <i>" closes nothing.
export const tidy = (rich: string) =>
  rich
    .replace(/<\/(b|i|sup|sub)>(\s*)<\1>/g, "$2")
    .replace(/<\/(b|i)><\/(b|i)>(\s*)<\2><\1>/g, "$3")
    .replace(/\s+/g, " ")
    .trim();

const TRAILING_TAGS = /((?:<\/(?:b|i|sup|sub)>)*)$/;
const LEADING_TAGS = /^((?:<(?:b|i|sup|sub)>)*)/;

// The lines of one paragraph as one text. A line that ends in a hyphen after a letter goes on
// without a space: the hyphen goes when the joined word is a word broken in two (parse-tasks.ts
// decides that the way history does), and stays in a compound ("польсько-української").
export const richJoinLines = (texts: string[]): string =>
  tidy(
    texts.reduce((all, text) => {
      if (!all) return text;
      const head = all.replace(TRAILING_TAGS, "");
      const closing = all.slice(head.length);
      const tail = text.replace(LEADING_TAGS, "");
      const opening = text.slice(0, text.length - tail.length);
      if (!/\p{L}[-‐]$/u.test(head) || !/^\p{Ll}/u.test(tail)) return `${all} ${text}`;
      const word = plainText(head).match(/(\p{L}+)[-‐]$/u)?.[1] ?? "";
      const next = plainText(tail).match(/^(\p{L}+)/u)?.[1] ?? "";
      const cyrillic = /[а-яіїєґ]/iu.test(word + next);
      const kept = cyrillic ? joinBroken(`${word}-`, next).includes("-") : !knownWord(`${word}${next}`);
      return `${kept ? head : head.slice(0, -1)}${closing}${opening}${tail}`;
    }, ""),
  );
