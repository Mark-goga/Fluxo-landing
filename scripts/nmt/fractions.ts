// A fraction set the way the booklets print it: the numerator over a dash, the denominator under
// it, all three separate pieces of one line ("2x – 7" over "—" over "3"). Such a group becomes
// one piece that carries the fraction as LaTeX (\dfrac{2x-7}{3}, drawn by KaTeX on the page) in
// `tex` and as plain text ("2x-7/3") in `text`.
// Only what the text layer shows in full is turned into a formula: a numerator with a gap where a
// sign is drawn rather than printed ("7 2" for 7√2), a Cyrillic word, a fraction inside a
// fraction or a character the formula has no sign for leaves the pieces as they are, and the task
// is shown as printed.
import type { TextPiece } from "./layout";
import { texText } from "../../src/data/nmt-official/rich-text";

// The booklets draw a fraction bar with an em dash, or with an en dash (a minus too) when both
// storeys are one character wide; such a bar has its storeys set tighter than any line of text.
const BAR = /^[—―–]+$/u;
const FUNCTIONS: Record<string, string> = { sin: "\\sin", cos: "\\cos", tg: "\\operatorname{tg}", ctg: "\\operatorname{ctg}", log: "\\log", lg: "\\lg", ln: "\\ln", arcsin: "\\arcsin", arccos: "\\arccos", arctg: "\\operatorname{arctg}" };
const SIGNS: Record<string, string> = { "–": "-", "−": "-", "-": "-", "+": "+", "=": "=", "·": "\\cdot ", "×": "\\times ", ":": ":", "(": "(", ")": ")", ".": ".", "π": "\\pi ", "α": "\\alpha ", "β": "\\beta ", "γ": "\\gamma ", "°": "^{\\circ}", "≤": "\\le ", "≥": "\\ge ", "<": "<", ">": ">", "'": "'", "’": "'", "|": "|" };

const middleOf = (piece: TextPiece) => piece.top + piece.height / 2;

// One run of a numerator or denominator as LaTeX, or undefined when it holds something a formula
// cannot carry over faithfully.
const runTex = (text: string, italic: boolean): string | undefined => {
  if (/\d\s+\d/.test(text)) return undefined;
  const compact = text.replace(/\s+/g, "");
  if (!compact) return "";
  if (/\p{Script=Cyrillic}/u.test(compact)) return undefined;
  const parts = compact.match(/[A-Za-z]+|\d+(?:,\d+)?|./gu) ?? [];
  const tex = parts.map((part) => {
    if (/^\d+(?:,\d+)?$/.test(part)) return part.replace(",", "{,}");
    if (/^[A-Za-z]+$/.test(part)) return italic ? part : (FUNCTIONS[part] ?? (part.length === 1 ? part : undefined));
    return SIGNS[part];
  });
  return tex.every((part) => part !== undefined) ? tex.join("") : undefined;
};

// A storey of a fraction (its numerator or its denominator) as LaTeX: an index set higher or
// lower inside it stays an index.
const storeyTex = (pieces: TextPiece[]): string | undefined => {
  if (!pieces.length) return undefined;
  const sorted = [...pieces].sort((a, b) => a.left - b.left);
  const words = sorted.filter((piece) => piece.text.trim().length >= 2);
  const tallest = [...(words.length ? words : sorted)].sort((a, b) => b.height - a.height)[0];
  if (!tallest) return undefined;
  // A storey is set in small type, its indices smaller still: an index is a piece of less than
  // four fifths of the storey's height whose foot stands clear above the storey's (a power) or
  // whose top hangs clear below the storey's (an index under).
  const bottom = tallest.top + tallest.height;
  const scriptIn = (piece: TextPiece) => {
    if (piece.height >= tallest.height * 0.8) return undefined;
    if (piece.top + piece.height < bottom - tallest.height * 0.15) return "sup";
    if (piece.top > tallest.top + tallest.height * 0.15) return "sub";
    return undefined;
  };
  const parts = sorted.map((piece) => {
    const runs = piece.runs ?? [{ text: piece.text, bold: false, italic: false }];
    const tex = runs.map((run) => runTex(run.text, run.italic));
    if (tex.some((part) => part === undefined)) return undefined;
    const joined = tex.join("");
    const script = scriptIn(piece);
    return script === "sup" ? `^{${joined}}` : script === "sub" ? `_{${joined}}` : joined;
  });
  return parts.every((part) => part !== undefined) ? parts.join("") : undefined;
};

// `numerator` is set when the numerator and the bar came as one piece ("2–" over "9").
type Fraction = { bar: TextPiece; above: TextPiece[]; below: TextPiece[]; numerator?: string };

// The pieces over and under a dash, each set within the dash's width and no further from it than
// one line (three quarters of one for an en dash).
const fractionAt = (bar: TextPiece, pieces: TextPiece[]): Fraction | undefined => {
  const reach = bar.height * (bar.text.includes("–") ? 0.75 : 1);
  const within = (piece: TextPiece) => piece !== bar && piece.page === bar.page && piece.left >= bar.left - 4 && piece.left + piece.width <= bar.left + bar.width + 4;
  const above = pieces.filter((piece) => within(piece) && middleOf(piece) < middleOf(bar) - bar.height * 0.15 && middleOf(piece) > middleOf(bar) - reach);
  const below = pieces.filter((piece) => within(piece) && middleOf(piece) > middleOf(bar) + bar.height * 0.15 && middleOf(piece) < middleOf(bar) + reach);
  return above.length && below.length ? { bar, above, below } : undefined;
};

// Some booklets set the numerator and its bar as one narrow piece, taller than a line ("2–" over
// "9"): the denominator starts inside that piece's own height, which a next line never does.
const MERGED = /^(.+?)\s*[—–]$/u;
const mergedAt = (piece: TextPiece, pieces: TextPiece[]): Fraction | undefined => {
  const match = piece.text.trim().match(MERGED);
  const runs = piece.runs ?? [{ text: piece.text, bold: false, italic: false }];
  const numerator = match?.[1] ? runTex(match[1], runs.some((run) => run.italic)) : undefined;
  if (!numerator || !/[\p{L}\p{N}]/u.test(match?.[1] ?? "") || piece.width > 40) return undefined;
  const below = pieces.filter(
    (other) =>
      other !== piece &&
      other.page === piece.page &&
      other.left + other.width / 2 > piece.left - 4 &&
      other.left + other.width / 2 < piece.left + piece.width + 4 &&
      other.top > piece.top + piece.height * 0.4 &&
      other.top < piece.top + piece.height &&
      piece.height > other.height * 1.2,
  );
  return below.length ? { bar: piece, above: [], below, numerator } : undefined;
};

// A whole fraction that came as one piece ("–4–3" for −4⁄3): its storeys share their width, so the
// piece is far narrower than its characters set in a row would be.
const COLLAPSED = /^([–-]?)\s*(\d+(?:,\d+)?)\s*[—–]\s*(\d+(?:,\d+)?)$/u;
const collapsed = (piece: TextPiece): TextPiece | undefined => {
  const match = piece.text.trim().match(COLLAPSED);
  if (!match) return undefined;
  const flat = piece.text.trim().length * piece.height * 0.3;
  if (piece.width > flat * 0.75) return undefined;
  const tex = `${match[1] ? "-" : ""}\\dfrac{${runTex(match[2] ?? "", false)}}{${runTex(match[3] ?? "", false)}}`;
  return { ...piece, text: texText(tex), runs: [{ text: texText(tex), bold: false, italic: false }], tex };
};

export const withFractions = (input: TextPiece[]): TextPiece[] => {
  const pieces = input.map((piece) => collapsed(piece) ?? piece);
  const found = [
    ...pieces.filter((piece) => BAR.test(piece.text.trim()) && piece.width >= 8).map((bar) => fractionAt(bar, pieces)),
    ...pieces.filter((piece) => !BAR.test(piece.text.trim())).map((piece) => mergedAt(piece, pieces)),
  ].filter((fraction): fraction is Fraction => Boolean(fraction));
  const partsOf = (fraction: Fraction) => [fraction.bar, ...fraction.above, ...fraction.below];
  const used = found.flatMap(partsOf);
  // A piece that two fractions claim, or a dash inside a storey, is a layout this reading does not
  // know; those fractions stay as printed.
  const clean = found.filter(
    (fraction) =>
      partsOf(fraction).every((piece) => used.filter((other) => other === piece).length === 1) &&
      ![...fraction.above, ...fraction.below].some((piece) => found.some((other) => other.bar === piece)),
  );
  const built = clean
    .map((fraction) => ({ fraction, numerator: fraction.numerator ?? storeyTex(fraction.above), denominator: storeyTex(fraction.below) }))
    .filter((item): item is { fraction: Fraction; numerator: string; denominator: string } => Boolean(item.numerator && item.denominator));
  const consumed = new Set(built.flatMap(({ fraction }) => partsOf(fraction)));
  const formulas = built.map(({ fraction, numerator, denominator }): TextPiece => {
    const all = partsOf(fraction);
    const left = Math.min(...all.map((piece) => piece.left));
    const right = Math.max(...all.map((piece) => piece.left + piece.width));
    const tex = `\\dfrac{${numerator}}{${denominator}}`;
    return { ...fraction.bar, left, width: right - left, text: texText(tex), runs: [{ text: texText(tex), bold: false, italic: false }], tex };
  });
  return [...pieces.filter((piece) => !consumed.has(piece)), ...formulas];
};
