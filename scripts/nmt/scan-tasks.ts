// Official NMT tasks kept exactly as УЦОЯО printed them: every task is the area of its page
// between its number and its key (a report) or the next task (a booklet), cut out as a picture.
// History has its own text transcription (parse-tasks.ts); the other subjects carry formulas,
// stress marks, underlined letters and drawn graphs that a PDF's text layer loses, so the page
// itself is the only faithful copy. What is read from the text layer is the structure: where a
// task begins and ends, its kind, its option letters, the key and the participants' answers.
import type { ImagePiece, Piece, TextPiece } from "./layout";
import { inScript, labelColumn, withLabelsInScript, type Script } from "./labels";
import { answerTable, at, bottom, clean, isDecoration, isNoise, lineText, tableStart, toLines, type Line } from "./parse-tasks";

export type ScanKind = "groups" | "single" | "match" | "order" | "three" | "open";
export type { Script };

// A part of one page, top to bottom, in the layout's units.
export type Region = { page: number; top: number; bottom: number };

export type ScanStats = { picks?: number[]; scores?: number[]; pValue?: number; failed?: number };

export type ScannedTask = {
  number: number;
  kind: ScanKind;
  labels: string[];
  rows: string[];
  keyText: string;
  key: number[];
  answer?: string[];
  stats?: ScanStats;
  regions: Region[];
  text: string;
  passage?: number;
  warnings: string[];
};

// A text or picture printed once for several tasks (a reading passage, a poem, a map).
export type ScannedPassage = { regions: Region[]; text: string; tasks: number[] };

// `fences`: what belongs to no task and no text but stands between them on the page, the
// report's tables of answers; an area's edge never moves into one (edges.ts).
export type ScannedTest = { tasks: ScannedTask[]; passages: ScannedPassage[]; warnings: string[]; fences: Region[] };

const ALPHABET: Record<Script, string[]> = {
  cyrillic: ["А", "Б", "В", "Г", "Д", "Е", "Ж", "З"],
  latin: ["A", "B", "C", "D", "E", "F", "G", "H"],
};
// A report sets the header of a Latin table with a Cyrillic "А" now and then (labels.ts).
const normalizeLetter = inScript;
const LETTER = /^[А-ДЕЖЗA-H]$/u;
// Every dash a PDF sets between "1" and "Б" in a key.
const DASH = "[‐‑‒–—―−-]";

const NUMBER_LEFT_MAX = 150;
const STATS_HEADER = /Відповіді учасників|Розподіл учасників/;
const KEY_CELL = /^(Ключ|Відповідь)$/;
const SECTION_HEADING = /^\d(\.\d+){1,4}\.?\s+\S/;
// The line a booklet opens a shared text with, or the instruction for a group of tasks.
const GROUP_OPENING =
  /^(Прочитайте|Уважно прочитайте|Ознайомтеся|Розгляньте|Прослухайте|Read|Lesen Sie|Lisez|Lea|Завдання\s+\d+\s*[–-]|У завданнях\s+\d+|Tasks?\s+\d+|Aufgaben?\s+\d+|Tâches?\s+\d+|Tareas?\s+\d+)/iu;
// "Проаналізуйте інформацію і виконайте завдання 14–16.": a group's material (a text, a map, a
// table) printed after the task before it. Only with the range of the tasks it serves.
const GROUP_MATERIAL = /^(Проаналізуйте|Розв[’'ʼ]?яжіть\s+завдання|Завдання\s+\d+\s+і\s+\d+\s+містять)/u;
const ANSWER_FORMAT = /варіант\w*\s+відповід|відповід\w*\s+на|бланк|Впишіть|Виберіть|Запишіть|Позначте|правильн\w*\s+відповід/iu;
const RANGE = /(?:завдан\p{L}*|tasks?|Aufgaben?|tâches?|tareas?|questions?)\s*(?:№\s*)?(\d{1,2})\s*[‐‑‒–—―−-]\s*(\d{1,2})/iu;

type Point = { page: number; top: number };
type Start = { number: number; piece: TextPiece; from: Point };
type Frame = { top: number; bottom: number };

const pointOf = (value: { page: number; top: number }): Point => ({ page: value.page, top: value.top });
const atPoint = (point: Point) => at(point);

// A task's first line of text can sit higher than its number, which is centred on it. A word
// counts only when it opens its own line: one with something printed to its left (the last
// option of the task before, "7  ревіталізацію…") belongs to that line, not to this task.
export const raisedFirstLine = (pieces: readonly TextPiece[], number: TextPiece, own: readonly TextPiece[]): TextPiece[] =>
  pieces.filter(
    (other) =>
      other.page === number.page &&
      other.top >= number.top - 34 &&
      other.top <= number.top + 12 &&
      other.left > number.left &&
      other.left < number.left + 140 &&
      /[a-zа-яіїєґ]{3}/iu.test(other.text) &&
      !pieces.some(
        (left) =>
          left !== other &&
          !own.includes(left) &&
          left.page === other.page &&
          Math.abs(left.top + left.height / 2 - (other.top + other.height / 2)) < Math.min(left.height, other.height) / 2 &&
          left.left + left.width <= other.left + 2,
      ),
  );

// A task starts at the left margin with its number: "12." in most layouts, a bare "12" on a line
// of its own in the foreign-language reports. Numbers count up from 1, so an option label or a
// figure inside a task is never taken for a start.
const findStarts = (lines: Line[], limit: number, allowSkip: boolean): Start[] => {
  const pieces = lines.flatMap((line) => line.pieces);
  const dotted = lines.some((line) => (line.pieces[0]?.left ?? Number.POSITIVE_INFINITY) <= NUMBER_LEFT_MAX && /^1\s*\.(\s|$)/.test(lineText(line.pieces)));
  const starts: Start[] = [];
  let column: number | undefined;
  for (const line of lines) {
    if ((starts.at(-1)?.number ?? 0) >= limit) break;
    const first = line.pieces[0];
    if (!first || first.left > NUMBER_LEFT_MAX) continue;
    const text = lineText(line.pieces);
    const match = dotted
      ? (text.match(/^(\d{1,2})\s*\.(\s|$)/) ?? (line.pieces.length > 1 ? first.text.match(/^\s*(\d{1,2})\s*$/) : null))
      : first.text.match(/^\s*(\d{1,2})\s*\.?(\s|$)/);
    const expected = (starts.at(-1)?.number ?? 0) + 1;
    // A report's tables count its tasks; a number printed inside a picture is skipped and found
    // again from the tables (scanTasks).
    if (!match || !(Number(match[1]) === expected || (allowSkip && starts.length > 0 && Number(match[1]) === expected + 1 && !dotted))) continue;
    if (!dotted && column !== undefined && Math.abs(first.left - column) > 14) continue;
    // "23 A moves B changes…" is a row of a gap-fill text's option table, not the task's start.
    const tokens = text.split(" ");
    if (!dotted && LETTER.test(tokens[1] ?? "") && tokens.filter((token) => LETTER.test(token)).length >= 3) continue;
    column ??= first.left;
    // A task's first line of text can sit higher than its number, which is centred on it.
    // Only words count: a table row of numbers above belongs to the task before.
    const beside = dotted ? raisedFirstLine(pieces, first, line.pieces) : [];
    const top = Math.min(first.top, ...line.pieces.map((piece) => piece.top), ...beside.map((piece) => piece.top));
    starts.push({ number: Number(match[1]), piece: first, from: { page: first.page, top } });
  }
  return starts;
};

// The table under a task in a report: its top (the "Ключ" cell can start above the header
// line), the key row and the participants' answers.
type StatsBlock = { top: Point; end: Point; keyText: string; optionCount: number; values: number[]; failedColumn: boolean };

const numberOf = (token: string) => Number(token.replace(/[–−]/g, "-").replace(",", "."));
const isKeyToken = (token: string) => /^([А-ДЕЖЗA-H]{1,5}|\d{1,5}|[‐‑‒–—―−-]?\d+(,\d+)?)$/u.test(token);

const readStats = (lines: Line[], index: number): StatsBlock | undefined => {
  const header = lines[index];
  if (!header) return undefined;
  const near = lines.slice(Math.max(0, index - 2), index + 8).filter((line) => line.page === header.page);
  const keyCells = near.flatMap((line) => line.pieces).filter((piece) => KEY_CELL.test(piece.text.trim()) && Math.abs(piece.top - header.top) <= 40);
  const top = Math.min(header.top, ...keyCells.map((piece) => piece.top));
  const after = lines.slice(index, index + 8).filter((line) => line.page === header.page && line.top - header.top < 140);
  for (const line of after) {
    // "10, 4" is one share split by the layout: "10,4".
    const tokens = lineText(line.pieces).replace(/^(Ключ|Відповідь)\s*/, "").replace(/(\d),\s+(\d)/g, "$1,$2").split(" ").filter(Boolean);
    const keyTokens: string[] = [];
    const rest = [...tokens];
    while (rest[0] && LETTER.test(rest[0]) && keyTokens.join("").length < 5) keyTokens.push(rest.shift() ?? "");
    if (!keyTokens.length && rest[0] && isKeyToken(rest[0])) keyTokens.push(rest.shift() ?? "");
    const values = rest.map(numberOf);
    const decimals = rest.filter((token) => /^\d+,\d$/.test(token)).length;
    if (keyTokens.length && values.length >= 3 && values.every(Number.isFinite) && decimals >= 2) {
      const headerText = near.map((candidate) => lineText(candidate.pieces)).join(" ");
      const failedColumn = /Не виконали/i.test(headerText);
      return {
        top: { page: header.page, top },
        end: { page: line.page, top: bottom(line.pieces.reduce((low, piece) => (bottom(piece) > bottom(low) ? piece : low))) },
        keyText: keyTokens.join(""),
        // Every option has its share, then "did not answer" in some years, then P, D and Rit.
        optionCount: values.length - 3 - (failedColumn ? 1 : 0),
        values,
        failedColumn,
      };
    }
  }
  return undefined;
};

// The option letters printed in a task: the run of the alphabet from its first letter, as
// standalone labels ("А", "Б"…). A Latin "B" naming a point on a figure is not a Cyrillic option.
const letterLabels = (pieces: TextPiece[], script: Script): string[] => {
  const alphabet = ALPHABET[script];
  const read = withLabelsInScript(pieces, alphabet);
  const found = new Set([...read.map((piece) => piece.text.trim()).filter((text) => LETTER.test(text)), ...labelColumn(read, alphabet)]);
  const run = alphabet.findIndex((letter) => !found.has(letter));
  return alphabet.slice(0, run < 0 ? alphabet.length : run);
};

const digitTexts = (pieces: TextPiece[]) => pieces.map((piece) => piece.text.trim().replace(/\.$/, "")).filter((text) => /^[1-7]$/.test(text));
const digitLabels = (pieces: TextPiece[]) => new Set(digitTexts(pieces)).size;

// The task's kind from its key: one letter, several letters, digits or a number.
const shapeTask = (
  keyText: string,
  optionCount: number,
  pieces: TextPiece[],
  text: string,
  script: Script,
): Pick<ScannedTask, "kind" | "labels" | "rows" | "key" | "answer" | "keyText"> & { problem?: string } => {
  const alphabet = ALPHABET[script];
  const compact = keyText.replace(/\s+/g, "").replace(new RegExp(DASH, "g"), "–");
  const steps = Array.from(compact.matchAll(/\d–+([А-ДЕЖЗA-H])/gu), (match) => normalizeLetter(match[1] ?? "", script));
  // A task of two parts: "1–28; 2–50" in a booklet's table.
  const parts = Array.from(compact.matchAll(/(?:^|;)\d–([–]?\d+(?:[,.]\d+)?)/gu), (match) => match[1] ?? "");
  if (parts.length > 1) return { kind: "open", labels: [], rows: [], key: [], answer: parts.map((part) => part.replace(".", ",")), keyText: parts.join("; ") };
  const letters = steps.length ? steps : /^[А-ДЕЖЗA-H]+$/u.test(compact) ? Array.from(compact, (letter) => normalizeLetter(letter, script)) : [];
  if (letters.length) {
    const printed = letterLabels(pieces, script);
    const needed = Math.max(...letters.map((letter) => alphabet.indexOf(letter))) + 1;
    if (letters.length === 1) {
      const labels = alphabet.slice(0, optionCount >= 2 ? optionCount : Math.max(printed.length, needed, 4));
      return { kind: "single", labels, rows: [], key: [labels.indexOf(letters[0] ?? "")], keyText: letters.join("") };
    }
    const labels = alphabet.slice(0, Math.max(printed.length, needed, letters.length + 1));
    const order = /послідовн|хронологічн/iu.test(text) && !/\(1\s*[–-]\s*\d\)/u.test(text);
    if (order) {
      const sequence = alphabet.slice(0, Math.max(printed.length, needed, letters.length));
      return { kind: "order", labels: sequence, rows: [], key: letters.map((letter) => sequence.indexOf(letter)), keyText: letters.join("") };
    }
    return {
      kind: "match",
      labels,
      rows: letters.map((_, index) => String(index + 1)),
      key: letters.map((letter) => labels.indexOf(letter)),
      keyText: letters.map((letter, index) => `${index + 1}–${letter}`).join(", "),
    };
  }
  // Biology's "three groups": a column of options 1–3 under each of three headings, one digit
  // a column ("212").
  const digits = digitTexts(pieces);
  if (/^[1-3]{3}$/.test(compact) && digits.length >= 9 && digits.every((digit) => Number(digit) <= 3)) {
    const labels = ["1", "2", "3"];
    return { kind: "groups", labels, rows: ["1", "2", "3"], key: Array.from(compact, (digit) => labels.indexOf(digit)), keyText: compact };
  }
  if (/^[1-7]{3}$/.test(compact) && new Set(compact).size === 3 && digitLabels(pieces) >= 6) {
    const labels = ["1", "2", "3", "4", "5", "6", "7"];
    return { kind: "three", labels, rows: [], key: Array.from(compact, (digit) => labels.indexOf(digit)), keyText: compact };
  }
  if (/^–?\d+([,.]\d+)?$/.test(compact)) {
    const answer = compact.replace(".", ",");
    return { kind: "open", labels: [], rows: [], key: [], answer: [answer], keyText: answer };
  }
  return { kind: "single", labels: [], rows: [], key: [], keyText: compact, problem: `unreadable key "${keyText}"` };
};

const statsOf = (kind: ScanKind, block: StatsBlock, labels: string[]): ScanStats => {
  const values = block.values.slice(0, -3);
  const pValue = block.values.at(-3);
  if (kind === "single") {
    const picks = values.slice(0, labels.length);
    const failed = block.failedColumn ? values[labels.length] : undefined;
    return { picks, ...(pValue === undefined ? {} : { pValue }), ...(failed === undefined ? {} : { failed }) };
  }
  return { scores: values, ...(pValue === undefined ? {} : { pValue }) };
};

// The printed area of every page: its text and pictures, without the page number.
const framesOf = (texts: TextPiece[], images: ImagePiece[]): Map<number, Frame> => {
  const frames = new Map<number, Frame>();
  [...texts, ...images].forEach((piece) => {
    const frame = frames.get(piece.page);
    frames.set(piece.page, { top: Math.min(frame?.top ?? piece.top, piece.top), bottom: Math.max(frame?.bottom ?? bottom(piece), bottom(piece)) });
  });
  return frames;
};

// From one point to another, page by page.
const regionsBetween = (from: Point, to: Point, frames: Map<number, Frame>): Region[] => {
  const regions: Region[] = [];
  for (let page = from.page; page <= to.page; page += 1) {
    const frame = frames.get(page);
    if (!frame) continue;
    const top = page === from.page ? from.top : frame.top;
    const end = page === to.page ? to.top : frame.bottom;
    if (end - top > 8) regions.push({ page, top, bottom: end });
  }
  return regions;
};

const inRegions = (piece: { page: number; top: number; height: number }, regions: Region[]) =>
  regions.some((region) => region.page === piece.page && piece.top + piece.height / 2 > region.top && piece.top + piece.height / 2 < region.bottom);

// A booklet's general instruction ("Завдання 1–15 мають по п'ять варіантів відповіді…") is not
// a shared text: its lines go, the rest of the block stays.
const withoutInstructions = (lines: Line[]): Line[] => {
  const kept: Line[] = [];
  let dropping = false;
  lines.forEach((line, index) => {
    const text = lineText(line.pieces);
    const previous = lines[index - 1];
    const gap = previous && previous.page === line.page ? line.top - previous.top : Number.POSITIVE_INFINITY;
    if (/^(Завдання|У завданнях|Розв[’'ʼ]?яжіть\s+завдання)\s+\d+\s*[–-]\s*\d+/u.test(text) || /^Завдання\s+\d+\s+і\s+\d+\s+містять/u.test(text)) {
      const paragraph = [text, ...lines.slice(index + 1, index + 4).map((next) => lineText(next.pieces))].join(" ");
      dropping = ANSWER_FORMAT.test(paragraph);
    } else if (dropping && gap > 30) dropping = false;
    if (!dropping) kept.push(line);
  });
  return kept;
};

// A foreign-language booklet prints its tasks in groups: "Task 2. Read the text below. For
// questions (6–10) choose the correct answer (A, B, C or D)." with the text and every question
// of the group under it. The group is one shared text; its questions have no area of their own.
// "Aufgebe 3" is a misprint in the German demo of 2026.
const GROUP_HEADING = /^(Task|Aufg[ae]be|Exercice|Tarea)\s+\d+$/iu;
const BOOKLET_HEADING = /^(Частина\s*«|Правильн\S*\s*відповід)/u;
const GROUP_RANGE = new RegExp(`\\(\\s*(\\d{1,2})\\s*${DASH}\\s*(\\d{1,2})\\s*\\)`, "u");

const scanGroups = (
  content: Line[],
  booklet: Map<number, string>,
  frames: Map<number, Frame>,
  textless: number[],
  end: Point,
  script: Script,
): ScannedTest | undefined => {
  const printed = content
    .filter((line) => GROUP_HEADING.test(lineText(line.pieces)))
    .map((line) => ({ group: Number(lineText(line.pieces).match(/\d+/)?.[0]), from: pointOf(line) }));
  if (printed.length < 3) return undefined;
  // A heading missing from the text is on a page set as one picture: the group starts at the top
  // of that page.
  const headings = printed.flatMap((heading, index) => {
    const next = printed[index + 1];
    const page = next && next.group > heading.group + 1 ? textless.find((candidate) => candidate > heading.from.page && candidate <= next.from.page) : undefined;
    const frame = page === undefined ? undefined : frames.get(page);
    return page !== undefined && frame ? [heading, { group: heading.group + 1, from: { page, top: frame.top } }] : [heading];
  });
  const lastKey = Math.max(...booklet.keys());
  const groups = headings.map((heading, index) => {
    const next = headings[index + 1]?.from ?? end;
    // The booklet's own headings between two groups ("Частина «ВИКОРИСТАННЯ МОВИ»", "Правильні
    // відповіді до завдань…") end the group before them.
    const stop = content.find((line) => at(line) > atPoint(heading.from) && at(line) < atPoint(next) && BOOKLET_HEADING.test(lineText(line.pieces).trim()));
    const to = stop ? pointOf(stop) : next;
    const inside = content.filter((line) => at(line) >= atPoint(heading.from) && at(line) < atPoint(to));
    const text = clean(inside.map((line) => lineText(line.pieces)).join(" "));
    const range = text.match(GROUP_RANGE);
    return { ...heading, to, text, first: range ? Number(range[1]) : undefined, last: range ? Number(range[2]) : undefined };
  });
  // A group that prints no range starts after the group before it and ends at the highest task
  // it shows: a gap "(27)" in its text or a numbered question "32 – Pardon…".
  groups.forEach((group, index) => {
    const inside = content.filter((line) => at(line) >= atPoint(group.from) && at(line) < atPoint(group.to));
    const numbered = inside.map((line) => Number(lineText(line.pieces).match(/^(\d{1,2})\s/)?.[1])).filter((number) => number >= 1 && number <= lastKey);
    const markers = Array.from(group.text.matchAll(/\((\d{1,2})\)/g), (match) => Number(match[1])).filter((number) => number >= 1 && number <= lastKey);
    const shown = [...numbered, ...markers];
    group.first ??= (groups[index - 1]?.last ?? 0) + 1;
    const nextFirst = groups.slice(index + 1).find((later) => later.first !== undefined)?.first;
    const ceiling = nextFirst === undefined ? lastKey : nextFirst - 1;
    group.last ??= shown.length ? Math.min(Math.max(...shown), ceiling) : nextFirst !== undefined || index === groups.length - 1 ? ceiling : undefined;
  });
  const tasks: ScannedTask[] = [];
  const passages: ScannedPassage[] = [];
  const warnings: string[] = [];
  groups.forEach((group) => {
    if (group.first === undefined || group.last === undefined || group.last < group.first) {
      warnings.push(`group ${group.group}: no task range`);
      return;
    }
    const numbers = Array.from({ length: group.last - group.first + 1 }, (_, offset) => (group.first ?? 0) + offset);
    const alphabet = ALPHABET[script];
    const wide = new RegExp(`\\(?\\s*[AА]\\s*${DASH}\\s*H\\s*\\)?`, "u").test(group.text);
    passages.push({ regions: regionsBetween({ page: group.from.page, top: group.from.top - 6 }, { page: group.to.page, top: group.to.top - 8 }, frames), text: group.text, tasks: numbers });
    numbers.forEach((number) => {
      const keyText = (booklet.get(number) ?? "").trim();
      const letter = normalizeLetter(keyText, script);
      const labels = alphabet.slice(0, Math.max(wide ? 8 : 4, alphabet.indexOf(letter) + 1));
      const taskWarnings = keyText ? (alphabet.includes(letter) ? [] : [`unreadable key "${keyText}"`]) : ["no key"];
      tasks.push({ number, kind: "single", labels, rows: [], keyText: letter, key: [labels.indexOf(letter)], regions: [], text: "", passage: passages.length - 1, warnings: taskWarnings });
    });
  });
  return { tasks, passages, warnings, fences: [] };
};

// A task's place in a report: from its start to its last table. A number printed inside a
// picture (a page typeset as one image) is missing from the text; such a task still has its
// table, and its area is everything between the tables around it.
type Span = { number: number; from: Point; limit: Point; piece?: TextPiece; blocks: StatsBlock[]; synthetic?: boolean };

// A task served by a shared text: the text's printed gap numbers "(23) ____", a printed range, or
// the run of tasks of one shape right after it.
const servedBy = (text: string, after: number, tasks: ScannedTask[]): number[] => {
  const markers = Array.from(text.matchAll(/\((\d{1,2})\)/g), (match) => Number(match[1])).filter((number) => number > after && number <= after + 12);
  if (markers.length >= 2) return tasks.filter((task) => markers.includes(task.number)).map((task) => task.number);
  const range = text.match(RANGE);
  if (range) return tasks.filter((task) => task.number >= Number(range[1]) && task.number <= Number(range[2])).map((task) => task.number);
  const following = tasks.filter((task) => task.number > after);
  const first = following[0];
  if (!first) return [];
  const run = following.findIndex((task) => task.kind !== first.kind || task.labels.length !== first.labels.length);
  return (run < 0 ? following : following.slice(0, run)).map((task) => task.number);
};

// A task printed as a picture with no text at all (a page of a report set as one image), read
// off the page by hand: where its shared text and its question are, and its table's row.
export type PicturedTask = { number: number; page: number; passageTop: number; top: number; bottom: number; key: string; values: number[]; failedColumn: boolean };

export const scanTasks = (pieces: Piece[], script: Script, pictured: PicturedTask[] = []): ScannedTest => {
  const texts = pieces.filter((piece): piece is TextPiece => piece.kind === "text" && !isNoise(piece));
  const images = pieces.filter((piece): piece is ImagePiece => piece.kind === "image" && !isDecoration(piece));
  const frames = framesOf(texts, images);
  const lines = toLines(texts);
  const tableIndex = tableStart(lines);
  const booklet = answerTable(lines);
  const tableAt = tableIndex >= 0 ? lines[tableIndex] : undefined;
  const content = tableAt ? lines.filter((line) => at(line) < at(tableAt)) : lines;
  const blocks = content
    .map((line, index) => (STATS_HEADER.test(lineText(line.pieces)) ? readStats(content, index) : undefined))
    .filter((block): block is StatsBlock => Boolean(block));
  const report = blocks.length > 0;
  const warnings: string[] = [];
  const documentEnd: Point = tableAt ? pointOf(tableAt) : { page: Math.max(...frames.keys()), top: Number.POSITIVE_INFINITY };
  if (!report) {
    const textless = [...frames.keys()].filter((page) => !texts.some((piece) => piece.page === page)).sort((a, b) => a - b);
    const grouped = scanGroups(content, booklet, frames, textless, documentEnd, script);
    if (grouped) {
      if (grouped.tasks.length !== booklet.size) grouped.warnings.push(`groups hold ${grouped.tasks.length} tasks, keys: ${booklet.size}`);
      return grouped;
    }
  }
  const starts = findStarts(content, report ? blocks.length : booklet.size || 99, report);
  const between = (block: StatsBlock, from: Point, limit: Point) => atPoint(block.top) > atPoint(from) && atPoint(block.top) < atPoint(limit);
  const spans: Span[] = starts.flatMap((start, index): Span[] => {
    const next = starts[index + 1];
    const limit = next ? next.from : documentEnd;
    const own = blocks.filter((block) => between(block, start.from, limit));
    // Several tables under one number: the parts of one task (numbers for answers), or tasks
    // whose numbers are inside a picture (an option's letter for an answer).
    const missing = next ? next.number - start.number - 1 : own.length - 1;
    const lettered = own.some((block) => /[А-ДЕЖЗA-H]/u.test(block.keyText));
    if (own.length < 2 || missing < 1 || !lettered) return [{ number: start.number, from: start.from, limit, piece: start.piece, blocks: own }];
    return own.map((block, blockIndex): Span => {
      const previous = own[blockIndex - 1];
      const last = blockIndex === own.length - 1;
      return previous
        ? { number: start.number + blockIndex, from: previous.end, limit: last ? limit : block.end, blocks: [block], synthetic: true }
        : { number: start.number, from: start.from, limit: block.end, piece: start.piece, blocks: [block] };
    });
  });
  const expected = report ? blocks.length : booklet.size;
  if (spans.length !== expected && !(report && spans.reduce((sum, span) => sum + Math.max(1, span.blocks.length), 0) === expected))
    warnings.push(`found ${spans.length} tasks, ${report ? "stats tables" : "keys"}: ${expected}`);

  type Gap = { after: number; from: Point; to: Point };
  const gaps: Gap[] = [];
  const picturedPassages: { number: number; regions: Region[]; text: string }[] = [];
  const tasks: ScannedTask[] = spans.map((span, index) => {
    const next = spans[index + 1];
    const own = content.filter((line) => at(line) >= atPoint(span.from) && at(line) < atPoint(span.limit));
    const taskWarnings: string[] = [];
    // The parts of the task: one, or one per question of a task in several parts, each with its
    // own table in a report (the tables themselves hold the answer and are left out).
    let parts: { from: Point; to: Point }[] = [{ from: span.from, to: span.limit }];
    if (report) {
      if (!span.blocks.length) taskWarnings.push("no stats table");
      else {
        parts = span.blocks.map((block, blockIndex) => ({ from: blockIndex === 0 ? span.from : (span.blocks[blockIndex - 1] as StatsBlock).end, to: block.top }));
        if (next) gaps.push({ after: span.number, from: (span.blocks.at(-1) as StatsBlock).end, to: next.from });
      }
    } else {
      const opening = own.findIndex((line, lineIndex) => {
        const text = lineText(line.pieces).trim();
        const paragraph = [text, ...own.slice(lineIndex + 1, lineIndex + 3).map((next) => lineText(next.pieces))].join(" ");
        return lineIndex > 0 && (GROUP_OPENING.test(text) || (GROUP_MATERIAL.test(text) && (RANGE.test(paragraph) || /^Завдання\s+\d+\s+і\s+\d+/u.test(text))));
      });
      if (opening > 0) {
        const cut = pointOf(own[opening] as Line);
        parts = [{ from: span.from, to: cut }];
        if (next) gaps.push({ after: span.number, from: cut, to: next.from });
      }
    }
    // A section heading or the report's conclusions after the last task are not part of it.
    const lastPart = parts.at(-1) as { from: Point; to: Point };
    const heading = own.find((line) => at(line) > atPoint(lastPart.from) && at(line) < atPoint(lastPart.to) && SECTION_HEADING.test(lineText(line.pieces)));
    if (heading) lastPart.to = pointOf(heading);
    const allRegions = parts.flatMap((part, partIndex) =>
      regionsBetween({ page: part.from.page, top: part.from.top - (partIndex === 0 && !span.synthetic ? 6 : -2) }, { page: part.to.page, top: part.to.top - 8 }, frames),
    );
    // A gap of a gap-fill text has only its number above its table: the task is the shared text.
    const ownWords = texts.filter((piece) => piece !== span.piece && piece.text.trim() !== String(span.number) && inRegions(piece, allRegions));
    const ownPictures = images.filter((image) => inRegions(image, allRegions));
    const hasOwn = ownWords.length > 0 || ownPictures.length > 0;
    const inside = texts.filter((piece) => inRegions(piece, allRegions));
    const text = clean(toLines(inside).map((line) => lineText(line.pieces)).join(" ")).replace(/^\d{1,2}\s*\.?\s*/, "");
    const regions = hasOwn ? allRegions : [];
    const keyText = (report ? span.blocks.map((block) => block.keyText).join(span.blocks.length > 1 ? ";" : "") : booklet.get(span.number)) ?? "";
    if (!keyText) taskWarnings.push("no key");
    const multipart = span.blocks.length > 1;
    const first = span.blocks[0];
    const shaped = multipart
      ? { kind: "open" as const, labels: [], rows: [], key: [], answer: span.blocks.map((block) => block.keyText.replace(new RegExp(DASH, "g"), "–")), keyText: span.blocks.map((block) => block.keyText).join("; ") }
      : shapeTask(keyText, first?.optionCount ?? 0, inside, text, script);
    if ("problem" in shaped && shaped.problem) taskWarnings.push(shaped.problem);
    if (multipart && !(shaped.answer ?? []).every((part) => /^–?\d+(,\d+)?$/.test(part))) taskWarnings.push(`parts ${shaped.keyText} are not numbers`);
    if (shaped.key.some((position) => position < 0)) taskWarnings.push(`key ${keyText} is not among ${shaped.labels.join("")}`);
    const stats = first && !multipart ? statsOf(shaped.kind, first, shaped.labels) : undefined;
    // УЦОЯО's own numbers check the key: the option whose share is the P-value is the key (to a
    // rounding; NMT-2022 counted the P-value a little lower).
    if (shaped.kind === "single" && stats?.picks && stats.pValue !== undefined) {
      const pValue = stats.pValue;
      const picks = stats.picks;
      const closest = picks.reduce((best, value, position) => (Math.abs(value - pValue) < Math.abs((picks[best] ?? 0) - pValue) ? position : best), 0);
      const right = picks[shaped.key[0] ?? -1];
      if (right === undefined || Math.abs(right - pValue) > Math.abs((picks[closest] ?? 0) - pValue) || Math.abs(right - pValue) > 0.6) taskWarnings.push(`key ${shaped.keyText}: ${right} picked it, P-value ${pValue}`);
    }
    return {
      number: span.number,
      kind: shaped.kind,
      labels: shaped.labels,
      rows: shaped.rows,
      keyText: shaped.keyText,
      key: shaped.key,
      ...(shaped.answer ? { answer: shaped.answer } : {}),
      ...(stats ? { stats } : {}),
      regions,
      text,
      warnings: taskWarnings,
    };
  });

  // Three different digits 1–7 right after a three-of-seven task are one more of them, even when
  // its option numbers are on a picture (geography 2026-2, № 30).
  tasks.forEach((task, index) => {
    const previous = tasks[index - 1];
    if (task.kind !== "open" || previous?.kind !== "three" || !/^[1-7]{3}$/.test(task.keyText) || new Set(task.keyText).size !== 3) return;
    const labels = ["1", "2", "3", "4", "5", "6", "7"];
    Object.assign(task, { kind: "three", labels, key: Array.from(task.keyText, (digit) => labels.indexOf(digit)), answer: undefined, stats: task.stats });
    delete task.answer;
  });

  pictured.forEach((picture) => {
    const optionCount = picture.values.length - 3 - (picture.failedColumn ? 1 : 0);
    const labels = ALPHABET[script].slice(0, optionCount);
    const block: StatsBlock = { top: { page: picture.page, top: picture.bottom }, end: { page: picture.page, top: picture.bottom }, keyText: picture.key, optionCount, values: picture.values, failedColumn: picture.failedColumn };
    tasks.push({
      number: picture.number,
      kind: "single",
      labels,
      rows: [],
      keyText: picture.key,
      key: [labels.indexOf(picture.key)],
      stats: statsOf("single", block, labels),
      regions: [{ page: picture.page, top: picture.top, bottom: picture.bottom }],
      text: "",
      warnings: [],
    });
    tasks.sort((a, b) => a.number - b.number);
    picturedPassages.push({ number: picture.number, regions: [{ page: picture.page, top: picture.passageTop, bottom: picture.top - 4 }], text: "" });
  });

  // What is printed between two tasks and belongs to neither: a text for the tasks after it, or
  // a picture set above the next task's number, which is part of that task.
  const found: { first: number; passage: ScannedPassage }[] = picturedPassages.map((item) => ({
    first: item.number,
    passage: { regions: item.regions, text: item.text, tasks: [item.number, ...servedBy(item.text, item.number, tasks)] },
  }));
  // The options of a run of tasks printed after it ("A Verkäufer…, B Guppys…" for the situations
  // 11–16) serve that run; a text with gaps "(17)" after them starts a passage of its own.
  const runBefore = (last: number): number[] => {
    const lastTask = tasks.find((task) => task.number === last);
    if (!lastTask) return [];
    const earlier = tasks.filter((task) => task.number <= last).reverse();
    const stop = earlier.findIndex((task) => task.kind !== lastTask.kind || task.labels.length !== lastTask.labels.length);
    return (stop < 0 ? earlier : earlier.slice(0, stop)).map((task) => task.number).reverse();
  };
  const passageAt = (from: Point, to: Point, lines: Line[]) => {
    const pictures = images.filter((image) => at(image) > atPoint(from) && at(image) < atPoint(to));
    const first = [...lines, ...pictures].sort((x, y) => at(x) - at(y))[0];
    return { pictures, first, regions: first ? regionsBetween({ page: first.page, top: first.top - 6 }, { page: to.page, top: to.top - 8 }, frames) : [] };
  };
  gaps.forEach((gap) => {
    const lines = withoutInstructions(
      content.filter((line) => at(line) > atPoint(gap.from) + 2 && at(line) < atPoint(gap.to) && !SECTION_HEADING.test(lineText(line.pieces))),
    );
    const { pictures, first, regions } = passageAt(gap.from, gap.to, lines);
    if (!first) return;
    if (lines.length < 3) {
      const owner = tasks.find((task) => task.number === gap.after + 1);
      // A page read by hand (pictured) is already cut into its text and its question.
      if (pictured.some((picture) => picture.page === first.page)) return;
      if (owner && pictures.length) owner.regions = [...regions, ...owner.regions];
      return;
    }
    const words = lines.map((line) => lineText(line.pieces)).join(" ");
    const optionsFirst = /^[A-HА-Д]\s/u.test(lineText(lines[0]?.pieces ?? []));
    const markerAt = lines.findIndex((line) => Array.from(lineText(line.pieces).matchAll(/\((\d{1,2})\)/g)).some((match) => Number(match[1]) > gap.after));
    if (optionsFirst && markerAt > 0) {
      // Back from the first gap to its paragraph's first line (and the title above it).
      let split = markerAt;
      while (split > 0) {
        const line = lines[split] as Line;
        const previous = lines[split - 1] as Line;
        if (previous.page !== line.page || line.top - previous.top > 40 || /^[A-HА-Д]\s/u.test(lineText(previous.pieces))) break;
        split -= 1;
      }
      const cut = pointOf(lines[split] as Line);
      const head = passageAt(gap.from, cut, lines.slice(0, split));
      const tail = lines.slice(split);
      const tailWords = tail.map((line) => lineText(line.pieces)).join(" ");
      found.push({ first: runBefore(gap.after)[0] ?? gap.after, passage: { regions: head.regions, text: clean(lines.slice(0, split).map((line) => lineText(line.pieces)).join(" ")), tasks: runBefore(gap.after) } });
      found.push({ first: gap.after + 1, passage: { regions: passageAt({ page: cut.page, top: cut.top - 1 }, gap.to, tail).regions, text: clean(tailWords), tasks: servedBy(tailWords, gap.after, tasks) } });
      return;
    }
    if (optionsFirst) {
      found.push({ first: runBefore(gap.after)[0] ?? gap.after, passage: { regions, text: clean(words), tasks: runBefore(gap.after) } });
      return;
    }
    // The range is printed in the instruction the material opens with.
    const opening = content.filter((line) => at(line) >= atPoint(gap.from) && at(line) <= atPoint(gap.from) + 2).map((line) => lineText(line.pieces));
    found.push({ first: gap.after + 1, passage: { regions, text: clean(words), tasks: servedBy([...opening, words].join(" "), gap.after, tasks) } });
  });
  const passages = found.sort((a, b) => a.first - b.first).map((item) => item.passage);
  // A text serves the tasks up to the next text.
  passages.forEach((passage, index) => {
    const nextFirst = passages[index + 1]?.tasks[0];
    if (nextFirst !== undefined) passage.tasks = passage.tasks.filter((number) => number < nextFirst);
  });
  passages.forEach((passage, index) =>
    passage.tasks.forEach((number) => {
      const task = tasks.find((candidate) => candidate.number === number);
      if (task) task.passage = index;
    }),
  );
  tasks.forEach((task) => {
    if (!task.regions.length && task.passage === undefined) task.warnings.push("nothing to show");
  });
  const fences = blocks.map((block) => ({ page: block.top.page, top: block.top.top, bottom: block.end.top }));
  return { tasks, passages, warnings, fences };
};
