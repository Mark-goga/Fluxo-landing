// Official NMT/ZNO tasks out of a УЦОЯО report or test booklet laid out by layout.ts. Two
// layouts exist: the report (each task followed by its key and the answers of participants)
// and the booklet (keys in a table at the end). Pictures are tied to the option or row whose
// label sits right above or below them; anything else in a task's area belongs to the task.
import type { ImagePiece, Piece, TextPiece } from "./layout";
import { texText } from "../../src/data/nmt-official/rich-text";

export type TaskKind = "single" | "match" | "order" | "three" | "open";

// How a task's text is read. History guesses the task's kind and labels from its words and joins
// pieces with spaces; the other subjects know the shape from the report's tables (scan-tasks.ts)
// and keep bold letters, italics and indices (rich.ts).
export type Shape = { kind: TaskKind; options: string[]; rows: string[] };
export type TextMode = {
  shape?: Shape;
  join: (pieces: TextPiece[]) => string;
  lines: (pieces: TextPiece[]) => Line[];
  // Whether a piece that reads as a label stands where a label is printed.
  labelAt?: (piece: TextPiece, line: Line) => boolean;
  // Lines of one paragraph into one text (hyphens at line ends).
  joinLines?: (texts: string[]) => string;
};

// `onImage`: the choice is a mark printed on the task's picture (a letter on a map) and has no
// text of its own.
export type ParsedChoice = { label: string; text: string; image?: ImagePiece; onImage?: boolean };

export type ParsedStats = { picks?: number[]; scores?: number[]; pValue?: number; failed?: number };

export type TaskImage = { piece: ImagePiece; caption: string };

export type ParsedTask = {
  number: number;
  kind: TaskKind;
  prompt: string;
  images: TaskImage[];
  options: ParsedChoice[];
  rows: ParsedChoice[];
  keyText: string;
  key: number[];
  stats?: ParsedStats;
  warnings: string[];
};

const LETTERS = ["А", "Б", "В", "Г", "Д"];
const NUMBER_LEFT_MAX = 140;
const LINE_TOLERANCE = 6;
const GRID_STEP_MAX = 60;
const PAGE_FOOTER_TOP = 1195;
const IMAGE_LABEL_GAP = 60;

// A line's pieces share a vertical middle: labels, numbers and text come in different sizes, so
// their tops can differ by more than their middles do.
export type Line = { page: number; top: number; middle: number; pieces: TextPiece[] };

export const clean = (text: string) => text.replace(/\s+/g, " ").trim();
export const at = (piece: { page: number; top: number }) => piece.page * 10_000 + piece.top;
export const bottom = (piece: { top: number; height: number }) => piece.top + piece.height;

export const toLines = (pieces: TextPiece[]): Line[] => {
  const lines: Line[] = [];
  const middleOf = (piece: TextPiece) => piece.top + piece.height / 2;
  for (const piece of [...pieces].sort((a, b) => middleOf(a) - middleOf(b) || a.left - b.left).sort((a, b) => a.page - b.page)) {
    const line = lines.find((other) => other.page === piece.page && Math.abs(other.middle - middleOf(piece)) <= LINE_TOLERANCE);
    if (line) {
      line.pieces.push(piece);
      line.top = Math.min(line.top, piece.top);
    } else lines.push({ page: piece.page, top: piece.top, middle: middleOf(piece), pieces: [piece] });
  }
  lines.forEach((line) => line.pieces.sort((a, b) => a.left - b.left));
  return lines.sort((a, b) => at(a) - at(b));
};

// A fraction (fractions.ts) reads as "1/14" in a plain caption.
export const lineText = (pieces: TextPiece[]) => clean(pieces.map((piece) => (piece.tex ? texText(piece.tex) : piece.text)).join(" "));

// Line breaks inside one paragraph become spaces. A hyphen at the end of a line is either a
// word broken in two ("госпо-" + "дарська") or a compound ("польсько-" + "української"): the
// joined word is a break when it occurs elsewhere in the document, or when the first part cannot
// be the first half of a compound adjective (short, or not ending like "-ально", "-сько", "-ико").
let documentWords = new Set<string>();

const wordsOf = (text: string): string[] => text.toLowerCase().match(/[a-zа-яіїєґ’']+/gu) ?? [];

export const joinBroken = (left: string, right: string): string => {
  const head = left.match(/([а-яіїєґ’']+)[-‐]$/iu)?.[1] ?? "";
  const tail = right.match(/^([а-яіїєґ’']+)/iu)?.[1] ?? "";
  const whole = `${head}${tail}`.toLowerCase();
  const stem = whole.slice(0, Math.max(head.length + 2, whole.length - 2));
  const seenWhole = [...documentWords].some((word) => word.startsWith(stem));
  const compound = /(но|ко|во|ро|чо|ло)$/iu.test(head) && head.length >= 5 && !seenWhole;
  return compound ? `${left}${right}` : `${left.slice(0, -1)}${right}`;
};

export const knownWord = (word: string) => documentWords.has(word.toLowerCase());

// Words of the document a transcription is read from (for the line-end hyphens above).
export const rememberWords = (pieces: TextPiece[]) => {
  documentWords = new Set(pieces.flatMap((piece) => wordsOf(piece.text)));
};

const joinLines = (texts: string[]): string =>
  texts.reduce((all, text) => (!all ? text : /[a-zа-яіїєґ’'][-‐]$/iu.test(all) && /^[а-яіїєґ’']/u.test(text) ? joinBroken(all, text) : `${all} ${text}`), "");

const HISTORY_MODE: TextMode = { join: lineText, lines: toLines };

export const isNoise = (piece: TextPiece) => (/^\d{1,3}$/.test(piece.text.trim()) && piece.top > PAGE_FOOTER_TOP) || /^\s*©/.test(piece.text);

// Demo booklets are designed pages: a band across the top and small icons are decoration, not
// pictures of a task.
export const isDecoration = (image: ImagePiece) => Math.min(image.width, image.height) < 45 || (image.width > 800 && image.height < 120);

// `from` is where the task's first line begins: the number may sit a few points lower than the
// text beside it.
export type Start = { number: number; piece: TextPiece; from: number };

// A task starts at the left margin with its number and a dot; the dot is sometimes a piece of
// its own ("12" + ".").
const findStarts = (lines: Line[], expected: number): Start[] => {
  const starts: Start[] = [];
  const pieces = lines.flatMap((line) => line.pieces);
  for (const line of lines) {
    const piece = line.pieces[0];
    const match = lineText(line.pieces).match(/^(\d{1,2})\s*\.(\s|$)/) ?? (line.pieces.length > 1 ? piece?.text.match(/^\s*(\d{1,2})\s*$/) : null);
    if (!piece || !match || piece.left > NUMBER_LEFT_MAX) continue;
    const value = Number(match[1]);
    // Text beside the number can start up to a dozen points higher than the number itself.
    const beside = pieces.filter((other) => other.page === piece.page && Math.abs(other.top - piece.top) <= 12 && other.left > piece.left && other.left < piece.left + 90);
    if (value === starts.length + 1) starts.push({ number: value, piece, from: Math.min(...line.pieces.map(at), ...beside.map(at)) });
    if (starts.length === expected) break;
  }
  return starts;
};

// The booklet's answer table: "21 1–В, 2–А, 3–Г, 4–Б", "25 АГВБ", "28 135". It starts at its
// header ("№ Відповідь", "Номер завдання Відповідь", "№ завдання Правильна відповідь"); a demo's cover also says «правильні
// відповіді», so the words alone do not mark it.
const TABLE_HEADER = /^(№|Номер)(\s+завдання)?(\s+(Правильна\s+)?відповідь)?$/i;
// The heading over the table of keys, which some PDFs set without spaces
// ("Правильнівідповідідозавдань…"): it belongs to the table, not to the last task above it.
const TABLE_HEADING = /Правильні\s*відповіді\s*до\s*завдань/iu;
const HEADING_REACH = 3;
export const tableStart = (lines: Line[]): number => {
  const header = lines.findIndex((line) => TABLE_HEADER.test(lineText(line.pieces)));
  const heading = (from: number, to: number) => lines.slice(from, to).findIndex((line) => TABLE_HEADING.test(lineText(line.pieces)));
  if (header < 0) return heading(0, lines.length);
  const above = heading(Math.max(0, header - HEADING_REACH), header);
  return above >= 0 ? Math.max(0, header - HEADING_REACH) + above : header;
};

export const answerTable = (lines: Line[]): Map<number, string> => {
  const table = new Map<number, string>();
  const startIndex = tableStart(lines);
  if (startIndex < 0) return table;
  // A row is a task number and the answer beside it, matched by their middles: the two are set
  // in different sizes, so their tops can differ by more than a line's tolerance.
  const pieces = lines.slice(startIndex + 1).flatMap((line) => line.pieces);
  const middle = (piece: TextPiece) => piece.top + piece.height / 2;
  const parts = new Map<number, string[]>();
  pieces
    .filter((piece) => /^\d{1,2}(\.\d)?$/.test(piece.text.trim()))
    .forEach((number) => {
      const answer = pieces
        .filter((piece) => piece !== number && piece.page === number.page && piece.left > number.left + 30 && Math.abs(middle(piece) - middle(number)) <= 12)
        .sort((a, b) => a.left - b.left);
      const [task = "", part] = number.text.trim().split(".");
      if (!answer.length) return;
      // "21.1 72" and "21.2 2": the answers to the parts of task 21.
      if (part) {
        parts.set(Number(task), [...(parts.get(Number(task)) ?? []), `${part}–${lineText(answer)}`]);
        return;
      }
      if (table.has(Number(task))) return;
      // "1, 2, 4" in one demo is the same three-of-seven key as "124".
      const key = lineText(answer).replace(/^(\d),\s*(\d),\s*(\d)$/, "$1$2$3");
      table.set(Number(task), key);
    });
  parts.forEach((answers, task) => table.set(task, answers.join("; ")));
  return new Map([...table].sort(([a], [b]) => a - b));
};

const kindOf = (prompt: string, keyText: string): TaskKind => {
  if (/^\d{3}$/.test(keyText)) return "three";
  if (/послідовн|Розташуйте|Упорядкуйте|за хронологією/i.test(prompt)) return "order";
  if (/1\s*[–-]\s*[А-Д]/.test(keyText)) return "match";
  if (/відповідність|Узгодьте|Увідповідніть|Поєднайте|\(1\s*[–-]\s*4\)/i.test(prompt)) return "match";
  return "single";
};

const labelsFor = (kind: TaskKind): { options: string[]; rows: string[] } => {
  if (kind === "three") return { options: ["1", "2", "3", "4", "5", "6", "7"], rows: [] };
  if (kind === "match") return { options: LETTERS, rows: ["1", "2", "3", "4"] };
  return { options: LETTERS.slice(0, 4), rows: [] };
};

const parseStats = (lines: Line[], kind: TaskKind): { keyText?: string; stats?: ParsedStats } => {
  const keyIndex = lines.findIndex((line) => line.pieces.some((piece) => piece.text.trim() === "Ключ"));
  if (keyIndex < 0) return {};
  const header = lines.slice(Math.max(0, keyIndex - 2), keyIndex + 3).map((line) => lineText(line.pieces)).join(" ");
  // The row starts with the key; the key and the numbers can come as one piece or several.
  const data = lines.slice(keyIndex).find((line) => {
    const [first = "", ...rest] = lineText(line.pieces).split(" ");
    return /^[А-Д]{1,5}$|^\d{3}$/.test(first) && rest.length > 0 && /\d,\d/.test(rest.join(" "));
  });
  if (!data) return {};
  const [keyText = "", ...values] = lineText(data.pieces).split(" ");
  const numbers = values
    .map((value) => Number(value.replace(",", ".")))
    .filter((value) => Number.isFinite(value));
  if (kind === "single") {
    const failedColumn = /Не виконали/i.test(header);
    const picks = numbers.slice(0, 4);
    const rest = numbers.slice(4);
    const failed = failedColumn ? rest.shift() : undefined;
    return { keyText, stats: { picks, pValue: rest[0], ...(failed === undefined ? {} : { failed }) } };
  }
  const columns = kind === "match" ? 5 : 4;
  return { keyText, stats: { scores: numbers.slice(0, columns), pValue: numbers[columns] } };
};

const keyIndexes = (kind: TaskKind, keyText: string, options: ParsedChoice[]): number[] => {
  const indexOf = (label: string) => options.findIndex((option) => option.label === label);
  if (kind === "three") return keyText.split("").map(indexOf);
  if (kind === "match") {
    const letters = /\d\s*[–-]+\s*[А-Д]/.test(keyText) ? Array.from(keyText.matchAll(/\d\s*[–-]+\s*([А-Д])/g), (match) => match[1] ?? "") : keyText.split("");
    return letters.map(indexOf);
  }
  const steps = Array.from(keyText.matchAll(/\d\s*[–-]+\s*([А-Д])/g), (match) => match[1] ?? "");
  return (steps.length ? steps : keyText.split("")).map(indexOf);
};

const labelText = (piece: TextPiece) => piece.text.trim().replace(/^(\d)[.)]$/, "$1");
const isLabel = (piece: TextPiece, labels: string[]) => labels.includes(labelText(piece));

// The label printed next to a picture: right above or right below it inside its width, or just
// left of it in its upper half.
const labelOf = (image: ImagePiece, labels: TextPiece[]): TextPiece | undefined => {
  const onPage = labels.filter((label) => label.page === image.page);
  const beside = onPage.find(
    (label) => label.left + label.width <= image.left + 6 && label.left >= image.left - 64 && label.top >= image.top - 12 && label.top <= image.top + Math.max(30, image.height / 2),
  );
  if (beside) return beside;
  return onPage
    .filter((label) => label.left + label.width / 2 >= image.left - 30 && label.left <= image.left + image.width)
    .map((label) => ({
      label,
      gap: label.top < image.top ? image.top - bottom(label) : label.top - bottom(image),
    }))
    .filter(({ gap }) => gap >= -6 && gap <= IMAGE_LABEL_GAP)
    .sort((a, b) => a.gap - b.gap)[0]?.label;
};

export type Segment = { start: Start; texts: TextPiece[]; images: ImagePiece[] };

// Words printed inside a picture (a poster's slogan, a map's names) are part of the picture.
const insideImage = (piece: TextPiece, images: ImagePiece[]) =>
  images.some(
    (image) =>
      image.page === piece.page &&
      piece.left + piece.width / 2 > image.left &&
      piece.left + piece.width / 2 < image.left + image.width &&
      piece.top + piece.height / 2 > image.top &&
      piece.top + piece.height / 2 < bottom(image),
  );

// The booklet prints an empty answer grid under matching and order tasks: a row of letters set
// close together and the digits 1–4 under it. It is not part of the task.
export const answerGridPieces = (lines: Line[]): Set<TextPiece> => {
  const drop = new Set<TextPiece>();
  const pieces = lines.flatMap((line) => line.pieces);
  // A header is either one piece "А Б В Г Д" or four or five letters in a row, close together and
  // at exactly one height (a grid can share a line with the task's own first row).
  const headers: TextPiece[][] = [
    ...pieces.filter((piece) => /^[А-Д](\s+[А-Д]){3,4}$/.test(piece.text.trim())).map((piece) => [piece]),
    ...pieces
      .filter((piece) => piece.text.trim() === "А")
      .map((first) =>
        LETTERS.map((letter) => pieces.find((piece) => piece.page === first.page && piece.text.trim() === letter && Math.abs(piece.top - first.top) <= 2 && piece.left > first.left - 1)),
      )
      .map((row) => row.filter((piece): piece is TextPiece => Boolean(piece)))
      .filter((row) => row.length >= 4 && row.slice(1).every((piece, index) => piece.left - (row[index]?.left ?? 0) > 0 && piece.left - (row[index]?.left ?? 0) <= GRID_STEP_MAX)),
  ];
  headers.forEach((header) => {
    header.forEach((piece) => drop.add(piece));
    const first = header[0];
    if (!first) return;
    pieces
      .filter((piece) => piece.page === first.page && piece.top > first.top && piece.top - first.top < 130)
      .filter((piece) => /^[1-4]$/.test(piece.text.trim()) && piece.left < first.left && piece.left > first.left - 80)
      .forEach((piece) => drop.add(piece));
  });
  return drop;
};

// Lines are grouped again without the grid: its letters could have anchored a line of their own.
export const withoutAnswerGrids = (lines: Line[], regroup: (pieces: TextPiece[]) => Line[] = toLines): Line[] => {
  const drop = answerGridPieces(lines);
  return regroup(lines.flatMap((line) => line.pieces).filter((piece) => !drop.has(piece)));
};

// Under a picture, its caption is quoted, starts with «Напис», or is a short line set off the
// text margin; a full-width line is the task's text going on, even when the picture is wider.
const looksLikeCaption = (piece: TextPiece, image: ImagePiece) =>
  /^\s*Напис/u.test(piece.text) ||
  // A question or a sentence going on after a quote is the task's text, not a caption.
  (!/[?,:]\s*$|»\s*,?\s+[а-яіїєґ]/u.test(piece.text.trim()) &&
    (/^\s*[«"“]/u.test(piece.text) || (piece.left > image.left + 15 && piece.width < image.width * 0.8)));

export const parseTask = (segment: Segment, booklet: Map<number, string>, mode: TextMode = HISTORY_MODE): ParsedTask => {
  const warnings: string[] = [];
  const join = mode.join;
  const allLines = withoutAnswerGrids(mode.lines(segment.texts.filter((piece) => !insideImage(piece, segment.images))), mode.lines);
  const cut = allLines.findIndex((line) => /Відповіді учасників|Розподіл учасників|^Ключ$|^(У завданнях|Завдання) \d+\s*[–-]\s*\d+/.test(lineText(line.pieces)));
  const contentLines = cut < 0 ? allLines : allLines.slice(0, cut);
  const statLines = cut < 0 ? [] : allLines.slice(cut);
  const contentEnd = contentLines.at(-1);
  const images = segment.images.filter((image) => !statLines[0] || at(image) < at(statLines[0]));

  const headText = lineText(contentLines[0]?.pieces ?? []).replace(/^\d{1,2}\s*\.?\s*/, "");
  const guessPrompt = [headText, ...contentLines.slice(1, 6).map((line) => lineText(line.pieces))].join(" ");
  const reportKey = parseStats(statLines, "single").keyText;
  const keyText = (booklet.get(segment.start.number) ?? reportKey ?? "").replace(/\s+/g, " ").trim();
  const kind = mode.shape?.kind ?? kindOf(guessPrompt, keyText);
  const stats = parseStats(statLines, kind).stats;
  const labelSets = mode.shape ? { options: mode.shape.options, rows: mode.shape.rows } : labelsFor(kind);
  const allowed = [...labelSets.options, ...labelSets.rows];

  const labelPieces = contentLines.flatMap((line, index) =>
    index === 0 ? [] : line.pieces.filter((piece) => isLabel(piece, allowed) && (mode.labelAt?.(piece, line) ?? true)),
  );
  // A picture can only be a choice when its label stands alone, with no answer text beside it:
  // "А" right under a map with "Ярослава Осмомисла" next to it is a text option.
  const loneLabels = labelPieces.filter((label) => {
    const line = contentLines.find((candidate) => candidate.pieces.includes(label));
    return !line?.pieces.some((piece) => !isLabel(piece, allowed) && piece.left > label.left && piece.left < label.left + 260);
  });
  // Choices start on the first line that holds a label; a label can sit a few points below the
  // text beside it, so the line counts, not the label.
  const labelLines = contentLines.filter((line) => line.pieces.some((piece) => labelPieces.includes(piece)));
  const firstLabelAt = labelLines.length ? Math.min(...labelLines.map(at)) : Number.POSITIVE_INFINITY;

  // Pictures with a label become that choice; the rest illustrate the task.
  const imageLabels = new Map<ImagePiece, TextPiece>();
  images.forEach((image) => {
    const label = labelOf(image, loneLabels);
    if (label) imageLabels.set(image, label);
  });
  const labelledImages = new Set(imageLabels.keys());
  const captionOf = new Map<TextPiece, TextPiece[]>();
  const used = new Set<TextPiece>();

  const freeLines = contentLines.filter((line) => !line.pieces.some((piece) => isLabel(piece, allowed)));
  // Pictures set side by side share a caption line under the tallest of them.
  const rowBottom = (image: ImagePiece) =>
    Math.max(...images.filter((other) => other.page === image.page && Math.abs(other.top - image.top) <= 20).map(bottom));
  imageLabels.forEach((label, image) => {
    const under = (piece: TextPiece) =>
      piece.page === image.page && !used.has(piece) && !isLabel(piece, allowed) && piece.left + piece.width / 2 >= image.left && piece.left <= image.left + image.width;
    const caption = freeLines.flatMap((line) => line.pieces).filter((piece) => under(piece) && piece.top >= bottom(image) - 4 && piece.top <= rowBottom(image) + 60);
    // A slogan under a poster runs on for a few lines set close together.
    let lastTop = Math.max(...caption.map((piece) => piece.top));
    for (const line of freeLines.filter((candidate) => candidate.page === image.page && candidate.top > lastTop)) {
      if (!caption.length || line.top - lastTop > 28) break;
      const more = line.pieces.filter((piece) => under(piece) && !caption.includes(piece));
      if (!more.length) break;
      caption.push(...more);
      lastTop = line.top;
    }
    captionOf.set(label, caption);
    caption.forEach((piece) => used.add(piece));
  });

  const choices = new Map<TextPiece, string[]>();
  for (const label of labelPieces) {
    if ([...imageLabels.values()].includes(label)) continue;
    const line = contentLines.find((candidate) => candidate.pieces.includes(label));
    if (!line) continue;
    const nextOnLine = line.pieces.find((piece) => piece.left > label.left && isLabel(piece, allowed));
    // In a matching task the rows' text ends where the column of lettered options begins.
    const sideLetters =
      kind === "match" && labelSets.rows.includes(labelText(label))
        ? contentLines
            .filter((candidate) => candidate.pieces.some((piece) => labelSets.rows.includes(labelText(piece))))
            .flatMap((candidate) => candidate.pieces)
            .filter((piece) => labelSets.options.includes(labelText(piece)) && piece.left > label.left + 30)
        : [];
    const letterColumn = sideLetters.length ? Math.min(...sideLetters.map((piece) => piece.left)) : Number.POSITIVE_INFINITY;
    const right = Math.min(nextOnLine ? nextOnLine.left - 4 : Number.POSITIVE_INFINITY, letterColumn - 4);
    const parts: string[] = [];
    const first = line.pieces.filter((piece) => piece.left > label.left && piece.left < right && !isLabel(piece, allowed));
    if (mode.shape) {
      if (first.length) parts.push(join(first));
      first.forEach((piece) => used.add(piece));
    } else
      first.forEach((piece) => {
        parts.push(piece.text);
        used.add(piece);
      });
    const textLeft = first[0]?.left ?? label.left + label.width;
    const lineIndex = contentLines.indexOf(line);
    for (const below of contentLines.slice(lineIndex + 1)) {
      // A label's box can start well left of its glyph (" 2 " drawn from the margin, geography
      // 2024-2 № 27), so a label below is in the column when its box reaches it.
      const sameColumnLabel = below.pieces.some((piece) => isLabel(piece, allowed) && piece.left + piece.width > label.left - 12 && piece.left < right);
      if (sameColumnLabel) break;
      // A continuation line starts under the option's text; the rest of that line (a closing
      // quote set apart, say) goes with it.
      // Some booklets wrap an option back to the label's own margin; such a line goes on in
      // lower case.
      const candidates = below.pieces.filter(
        (piece) =>
          (piece.left > label.left + 4 || (piece.left >= label.left - 4 && /^\s*[a-zа-яіїєґ(]/u.test(piece.text))) &&
          piece.left < right &&
          !used.has(piece) &&
          !isLabel(piece, allowed),
      );
      const inColumn = candidates[0] && candidates[0].left <= textLeft + 40 ? candidates : [];
      if (!inColumn.length) {
        // Text further left ends a one-column option; in a matching task it is the other column.
        if (kind !== "match" && below.pieces.some((piece) => piece.left < label.left - 12 && !used.has(piece))) break;
        continue;
      }
      inColumn.forEach((piece) => used.add(piece));
      parts.push(join(inColumn));
    }
    choices.set(label, parts);
  }


  const toChoice = (label: TextPiece): ParsedChoice => {
    const image = [...imageLabels.entries()].find(([, owner]) => owner === label)?.[0];
    const text = image ? lineText(captionOf.get(label) ?? []) : (mode.joinLines ?? joinLines)((choices.get(label) ?? []).map(clean));
    return { label: labelText(label), text, ...(image ? { image } : {}) };
  };
  const ordered = (labels: string[]) =>
    labels
      .map((value) => labelPieces.filter((piece) => labelText(piece) === value))
      .map((found, index) => {
        if (found.length > 1 && kind !== "match") warnings.push(`label ${labels[index]} found ${found.length} times`);
        return found;
      });

  let options: ParsedChoice[] = [];
  let rows: ParsedChoice[] = [];
  if (kind === "match") {
    const digitLabels = labelPieces.filter((piece) => labelSets.rows.includes(labelText(piece)));
    const letterLabels = labelPieces.filter((piece) => labelSets.options.includes(labelText(piece)));
    rows = labelSets.rows.map((value) => digitLabels.find((piece) => labelText(piece) === value)).filter((piece): piece is TextPiece => Boolean(piece)).map(toChoice);
    options = labelSets.options.map((value) => letterLabels.find((piece) => labelText(piece) === value)).filter((piece): piece is TextPiece => Boolean(piece)).map(toChoice);
  } else {
    options = ordered(labelSets.options)
      .map((found) => found[0])
      .filter((piece): piece is TextPiece => Boolean(piece))
      .map(toChoice);
  }

  // Text right under a task picture (a cartoon's lines, a document's title) is its caption.
  // Letters printed on a map are the options themselves: «позначеними на картосхемі (А – Д)».
  if (kind === "match" && !options.length && images.length && /\(А\s*[–-]\s*Д\)/.test(guessPrompt)) {
    options = labelSets.options.map((label) => ({ label, text: "", onImage: true }));
  }
  const taskImages: TaskImage[] = images
    .filter((image) => !labelledImages.has(image))
    .map((image) => {
      // A caption's line is under the picture: a line that runs on past it is the task's text
      // ("І. Частинка 1 – акцептор…" under the formulas, chemistry 2024-2 № 4).
      const underOnly = (piece: TextPiece) =>
        (contentLines.find((line) => line.pieces.includes(piece))?.pieces ?? [piece]).every((other) => other.left >= image.left - 15 && other.left + other.width <= image.left + image.width + 40);
      const caption = contentLines
        .flatMap((line) => line.pieces)
        .filter(
          (piece) =>
            !used.has(piece) &&
            underOnly(piece) &&
            !isLabel(piece, allowed) &&
            piece.page === image.page &&
            piece.top >= bottom(image) - 4 &&
            piece.top <= bottom(image) + 30 &&
            piece.width <= image.width + 40 &&
            looksLikeCaption(piece, image) &&
            piece.left + piece.width / 2 >= image.left &&
            piece.left <= image.left + image.width,
        );
      // A long caption runs on in lines set close under each other, in the same small type.
      let lastTop = Math.max(...caption.map((piece) => piece.top));
      for (const line of contentLines.filter((candidate) => candidate.page === image.page && candidate.top > lastTop)) {
        if (!caption.length || line.top - lastTop > 28) break;
        const more = line.pieces.filter(
          (piece) =>
            !used.has(piece) &&
            !isLabel(piece, allowed) &&
            piece.height <= Math.max(0, ...caption.map((item) => item.height)) + 2 &&
            piece.width <= image.width + 40 &&
            piece.left + piece.width / 2 >= image.left &&
            piece.left <= image.left + image.width,
        );
        if (!more.length) break;
        caption.push(...more);
        lastTop = line.top;
      }
      // Short labels right above a picture ("аверс", "реверс") name its parts.
      const above = contentLines
        .flatMap((line) => line.pieces)
        .filter(
          (piece) =>
            !used.has(piece) &&
            !isLabel(piece, allowed) &&
            piece.page === image.page &&
            bottom(piece) <= image.top + 4 &&
            bottom(piece) >= image.top - 40 &&
            piece.text.trim().length <= 25 &&
            !/[.?!:;,]$/.test(piece.text.trim()) &&
            !contentLines[0]?.pieces.includes(piece) &&
            piece.left > image.left + 20 &&
            piece.left + piece.width / 2 >= image.left &&
            piece.left <= image.left + image.width,
        );
      above.forEach((piece) => used.add(piece));
      caption.forEach((piece) => used.add(piece));
      return { piece: image, caption: [above.sort((x, y) => x.left - y.left).map((piece) => clean(piece.text)).join(", "), lineText(caption)].filter(Boolean).join(". ") };
    });
  const promptLines = contentLines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => at(line) < firstLabelAt)
    .map(({ line, index }) => {
      // The task's number goes; the rest of its piece ("13. Який з наведених…") stays.
      const pieces = line.pieces
        .filter((piece) => !used.has(piece) && !isLabel(piece, allowed))
        .map((piece) => (piece === segment.start.piece ? { ...piece, text: piece.text.replace(/^\s*\d{1,2}\s*\.?/, "") } : piece));
      const text = join(pieces);
      return index === 0 ? text.replace(/^[.\s]+/, "") : text;
    })
    .filter(Boolean);
  const prompt = (mode.joinLines ?? joinLines)(promptLines);
  const leftovers = contentLines
    .filter((line) => at(line) >= firstLabelAt)
    .flatMap((line) => line.pieces)
    .filter((piece) => !used.has(piece) && !isLabel(piece, allowed));
  if (leftovers.length) warnings.push(`unplaced text: ${clean(leftovers.map((piece) => piece.text).join(" | ")).slice(0, 160)}`);

  const key = keyIndexes(kind, keyText, options);
  if (!contentEnd) warnings.push("empty task");
  return { number: segment.start.number, kind, prompt, images: taskImages, options, rows, keyText, key, ...(stats ? { stats } : {}), warnings };
};

export const parseTasks = (pieces: Piece[], expected: number): { tasks: ParsedTask[]; warnings: string[] } => {
  const texts = pieces.filter((piece): piece is TextPiece => piece.kind === "text" && !isNoise(piece));
  documentWords = new Set(texts.flatMap((piece) => wordsOf(piece.text)));
  const images = pieces.filter((piece): piece is ImagePiece => piece.kind === "image" && !isDecoration(piece));
  const lines = toLines(texts);
  const booklet = answerTable(lines);
  const tableAt = lines[tableStart(lines)];
  const starts = findStarts(lines, expected);
  const warnings: string[] = [];
  if (starts.length !== expected) warnings.push(`found ${starts.length} of ${expected} tasks`);
  const end = tableAt ? at(tableAt) : Number.POSITIVE_INFINITY;
  const segments: Segment[] = starts.map((start, index) => {
    const from = start.from;
    const next = starts[index + 1];
    const to = next ? next.from : end;
    return {
      start,
      texts: texts.filter((piece) => at(piece) >= from && at(piece) < to),
      images: images.filter((image) => at(image) >= from - 2 && at(image) < to),
    };
  });
  return { tasks: segments.map((segment) => parseTask(segment, booklet)), warnings };
};

// Every word printed in a task's area, minus the report's statistics, the instructions and the
// answer grids: what a transcription has to contain (scripts/nmt/verify.ts).
export const printedWords = (pieces: Piece[], expected: number): Map<number, string[]> => {
  const texts = pieces.filter((piece): piece is TextPiece => piece.kind === "text" && !isNoise(piece));
  const lines = toLines(texts);
  const tableAt = lines[tableStart(lines)];
  const end = tableAt ? at(tableAt) : Number.POSITIVE_INFINITY;
  const starts = findStarts(lines, expected);
  return new Map(
    starts.map((start, index) => {
      const next = starts[index + 1];
      const inside = texts.filter((piece) => at(piece) >= start.from && at(piece) < (next ? next.from : end));
      const taskLines = withoutAnswerGrids(toLines(inside));
      const cut = taskLines.findIndex((line) => /Відповіді учасників|Розподіл учасників|^Ключ$|^(У завданнях|Завдання) \d+\s*[–-]\s*\d+/.test(lineText(line.pieces)));
      const content = cut < 0 ? taskLines : taskLines.slice(0, cut);
      return [start.number, content.flatMap((line) => line.pieces).flatMap((piece) => piece.text.toLowerCase().match(/[a-zа-яіїєґ’']{3,}/gu) ?? [])];
    }),
  );
};
