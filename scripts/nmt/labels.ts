// The labels of a task's options and rows as the text layer gives them, for any exam and either
// script. Letters that look the same in the Latin and the Cyrillic alphabet are set one for the
// other now and then: a Latin "A" as the first option of a Ukrainian test (physics 2026-1, № 16),
// a Cyrillic "с" inside an English word, a Cyrillic "А" over a Latin report's column. Read as
// printed, such a letter is not the label or the word it shows. And a label may share one piece
// with its option ("В 2").
import type { TextPiece } from "./layout";

export type Script = "cyrillic" | "latin";

export const CYRILLIC_TO_LATIN: Readonly<Record<string, string>> = {
  а: "a", с: "c", е: "e", о: "o", р: "p", х: "x", у: "y", і: "i",
  А: "A", В: "B", С: "C", Е: "E", Н: "H", І: "I", К: "K", М: "M", О: "O", Р: "P", Т: "T", Х: "X",
};

export const LATIN_TO_CYRILLIC: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(CYRILLIC_TO_LATIN).map(([cyrillic, latin]) => [latin, cyrillic]));

// The letter as the script has it: "A" in a Cyrillic test is "А".
export const inScript = (letter: string, script: Script): string => (script === "latin" ? (CYRILLIC_TO_LATIN[letter] ?? letter) : (LATIN_TO_CYRILLIC[letter] ?? letter));

// The script of a task's option labels: Cyrillic when one of them is.
export const scriptOfLabels = (labels: string[]): Script => (labels.some((label) => /\p{Script=Cyrillic}/u.test(label)) ? "cyrillic" : "latin");

// A piece that is one letter of the other script standing where the task's labels stand (in the
// column of another label) is that label: "A" over "Б В Г Д" is "А". A letter elsewhere (a point
// "A" on a figure, a word) stays as printed.
export const withLabelsInScript = (pieces: TextPiece[], labels: string[]): TextPiece[] => {
  const script = scriptOfLabels(labels);
  const isLabel = (piece: TextPiece) => labels.includes(piece.text.trim());
  const column = pieces.filter(isLabel).map((piece) => piece.left);
  return pieces.map((piece) => {
    const text = piece.text.trim();
    const read = inScript(text, script);
    if (text.length !== 1 || read === text || !labels.includes(read) || labels.includes(text)) return piece;
    if (pieces.some((other) => other !== piece && other.text.trim() === read)) return piece;
    if (!column.some((left) => Math.abs(left - piece.left) <= 6)) return piece;
    const swap = (value: string) => value.replace(text, read);
    return { ...piece, text: swap(piece.text), ...(piece.runs ? { runs: piece.runs.map((run) => ({ ...run, text: swap(run.text) })) } : {}) };
  });
};

// The labels printed one under another at the start of their lines: "А", "Б" set alone or with
// their option ("В 2", "Г 14" in one piece, math 2026-2 № 8), read in the column that holds the
// most of them. A label inside a sentence or a formula is in no such column, and a line that only
// starts with a label's letter ("В одній зі статей…", "А ти…") is no label where that label is
// set alone.
type Mark = { label: string; piece: TextPiece; alone: boolean };

const columnMarks = (pieces: TextPiece[], labels: readonly string[]): Mark[] => {
  // Nothing of its line before it: "сполуки А та … ." names an option, it is no label.
  const startsLine = (piece: TextPiece) =>
    !pieces.some((other) => other !== piece && other.page === piece.page && other.left + other.width <= piece.left + 2 && Math.min(other.top + other.height, piece.top + piece.height) - Math.max(other.top, piece.top) > piece.height / 2);
  const found = pieces.flatMap((piece): Mark[] => {
    const match = piece.text.trim().match(/^(\S+?)[.)]?(\s.*)?$/u);
    const label = match?.[1] ?? "";
    return labels.includes(label) && startsLine(piece) ? [{ label, piece, alone: match?.[2] === undefined }] : [];
  });
  const marks = found.filter((mark) => mark.alone || !found.some((other) => other.alone && other.label === mark.label));
  return marks
    .map((mark) => marks.filter((other) => Math.abs(other.piece.left - mark.piece.left) <= 6))
    .reduce<Mark[]>((best, column) => (new Set(column.map((mark) => mark.label)).size > new Set(best.map((mark) => mark.label)).size ? column : best), []);
};

export const labelColumn = (pieces: TextPiece[], labels: readonly string[]): Set<string> => new Set(columnMarks(pieces, labels).map((mark) => mark.label));

// A piece of the label column that starts with its label and goes on with its option ("Г 14")
// becomes the label and the option, as a booklet sets them apart elsewhere ("А", " 5").
export const withLabelsApart = (pieces: TextPiece[], labels: readonly string[]): TextPiece[] => {
  const marks = columnMarks(pieces, labels);
  if (new Set(marks.map((mark) => mark.label)).size < 2) return pieces;
  const merged = new Set(marks.filter((mark) => !mark.alone).map((mark) => mark.piece));
  return pieces.flatMap((piece) => {
    const match = piece.text.match(/^(\s*)(\S+?)([.)]?)(\s+)(\S.*)$/u);
    const label = match?.[2] ?? "";
    // "А Б В Г Д" is the header of an answer grid, not a label and its option.
    const headerRow = (match?.[5] ?? "").split(/\s+/).every((token) => labels.includes(token));
    if (!match || headerRow || !merged.has(piece) || (piece.runs?.length ?? 1) > 1) return [piece];
    const perChar = piece.width / Math.max(1, piece.text.length);
    const head = `${match[1] ?? ""}${label}${match[3] ?? ""}`;
    const tail = `${match[4] ?? ""}${match[5] ?? ""}`;
    const run = piece.runs?.[0];
    const part = (text: string, offset: number): TextPiece => ({
      ...piece,
      text,
      left: piece.left + offset * perChar,
      width: text.length * perChar,
      ...(run ? { runs: [{ ...run, text }] } : {}),
      ...(piece.order === undefined ? {} : { order: piece.order + offset * 1e-4 }),
    });
    return [part(head, 0), part(tail, head.length)];
  });
};
