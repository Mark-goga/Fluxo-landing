// A text printed once for several tasks (a reading passage, a poem, a gap-fill text) as text. Its
// lines are read in the order the PDF itself sets them (text frames one after another, so two
// columns stay two columns), and that order must read down the page and from column to column. What a passage holds besides its text is taken out for its tasks: the options of a
// gap ("23 A early B former C past D preceded"), a list of options shared by several gaps
// ("A die meisten Deutschen sind… B manchmal…"), and the questions of a booklet's group ("6 Welche
// Aussage… A … B …"). Every letter and digit of the area must end up in exactly one of them.
import type { ImagePiece, TextPiece } from "./layout";
import { isDecoration, isNoise, parseTask, type Line, type ParsedChoice } from "./parse-tasks";
import { boxOf, type Box } from "./ink";
import { escapeText } from "../../src/data/nmt-official/rich-text";
import { labelAt, plainText, richJoin, richJoinLines, richLines, splitRuns, tidy, withoutWholeStyle } from "./rich";
import type { ScannedPassage, ScannedTask } from "./scan-tasks";
import { inRegions, SYMBOL_FONT, UNREADABLE } from "./text-tasks";

export type PassageQuestion = { prompt: string; options: ParsedChoice[] };
export type PassageText = {
  text: string;
  images: ImagePiece[];
  // Options of a task that has no area of its own: a gap's row, or the shared list.
  options: Map<number, ParsedChoice[]>;
  // Options printed once for the tasks of the text that ask about it from their own area.
  shared?: ParsedChoice[];
  questions: Map<number, PassageQuestion>;
};
export type PassageResult = { ok: true; passage: PassageText; boxes: Box[]; masks: Box[] } | { ok: false; reason: string; boxes: Box[] };

const bottomOf = (piece: { top: number; height: number }) => piece.top + piece.height;

// Pieces in the order the PDF sets them, cut into frames: a frame goes on along its line or onto
// the next line of its column; anything else (the next column, a box beside the text) starts a
// new one.
export const framesOf = (pieces: TextPiece[]): TextPiece[][] => {
  const frames: TextPiece[][] = [];
  [...pieces]
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .forEach((piece) => {
      const frame = frames.at(-1);
      const last = frame?.at(-1);
      if (!frame || !last || last.page !== piece.page) {
        frames.push([piece]);
        return;
      }
      const sameLine = Math.min(bottomOf(last), bottomOf(piece)) - Math.max(last.top, piece.top) >= Math.min(last.height, piece.height) * 0.5 && piece.left >= last.left;
      const frameLeft = Math.min(...frame.map((item) => item.left));
      const frameRight = Math.max(...frame.map((item) => item.left + item.width));
      const nextLine = piece.top > last.top && piece.top - bottomOf(last) < last.height * 2.2 && piece.left >= frameLeft - 40 && piece.left < frameRight;
      if (sameLine || nextLine) frame.push(piece);
      else frames.push([piece]);
    });
  return frames;
};

const bold = (piece: TextPiece) => Boolean(piece.runs?.length) && (piece.runs ?? []).every((run) => run.bold);
// Booklets set a label in Cyrillic or Latin letters that look the same.
const LOOKALIKE: Record<string, string> = { А: "A", В: "B", С: "C", Е: "E", Н: "H", К: "K", М: "M", О: "O", Р: "P", Т: "T", Х: "X" };
const fold = (letter: string) => LOOKALIKE[letter] ?? letter;

const letters = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]/gu) ?? []).sort().join("");

// Frames read down a page and from a column to the one on its right; a frame that starts above
// the one before it, in its column or to the left of it, would be read out of order.
const outOfOrder = (frames: TextPiece[][]): boolean =>
  frames.some((frame, index) => {
    const previous = frames[index - 1];
    if (!previous || previous[0]?.page !== frame[0]?.page) return false;
    const top = Math.min(...frame.map((piece) => piece.top));
    const previousTop = Math.min(...previous.map((piece) => piece.top));
    const left = Math.min(...frame.map((piece) => piece.left));
    const previousLeft = Math.min(...previous.map((piece) => piece.left));
    return top < previousTop - 20 && left < previousLeft + 40;
  });

type Ordered = { line: Line; frame: number };
const RUN_ON_MARGIN = 6;

const lineRight = (line: Line) => Math.max(...line.pieces.map((piece) => piece.left + piece.width));
// Where a line's words start: a mark hung out before them (a shape, a bullet) stays out.
const lineLeft = (line: Line) => Math.min(...(line.pieces.filter((piece) => /[\p{L}\p{N}]/u.test(piece.text)).length ? line.pieces.filter((piece) => /[\p{L}\p{N}]/u.test(piece.text)) : line.pieces).map((piece) => piece.left));

// A frame's lines as paragraphs: a line that ends short of the frame's right edge, or before a
// line set in further, ends its paragraph; the rest run on.
const paragraphs = (lines: Line[]): string[] => {
  const right = Math.max(...lines.map(lineRight));
  const left = Math.min(...lines.map(lineLeft));
  const out: string[][] = [[]];
  lines.forEach((line, index) => {
    out.at(-1)?.push(richJoin(line.pieces));
    const next = lines[index + 1];
    const short = lineRight(line) < right - 30;
    const indented = next ? lineLeft(next) > left + 8 && lineLeft(next) > lineLeft(line) + 8 : false;
    if (next && (short || indented)) out.push([]);
  });
  return out.filter((paragraph) => paragraph.length).map(richJoinLines);
};

export const transcribePassage = (
  passage: ScannedPassage,
  tasks: ScannedTask[],
  pageTexts: TextPiece[],
  pageImages: ImagePiece[],
): PassageResult => {
  const images = pageImages.filter((image) => !isDecoration(image) && inRegions(image, passage.regions));
  const raw = pageTexts.filter((piece) => !isNoise(piece) && inRegions(piece, passage.regions));
  const boxes = [...raw.map(boxOf), ...images.map(boxOf)];
  const fail = (reason: string): PassageResult => ({ ok: false, reason, boxes });
  if (!raw.length) return fail("no text");
  const unreadable = raw.find((piece) => UNREADABLE.test(piece.text));
  if (unreadable) return fail(`unreadable character in "${unreadable.text.trim()}"`);
  const symbol = raw.find((piece) => SYMBOL_FONT.test(piece.font ?? "") && /[A-Za-z]/.test(piece.text));
  if (symbol) return fail(`symbol font letter "${symbol.text.trim()}"`);
  const inPicture = (piece: TextPiece) =>
    images.some((image) => image.page === piece.page && piece.left + piece.width / 2 > image.left && piece.left + piece.width / 2 < image.left + image.width && piece.top + piece.height / 2 > image.top && piece.top + piece.height / 2 < image.top + image.height);
  if (raw.some(inPicture)) return fail("text printed over a picture");
  const pieces = splitRuns(raw);
  const frames = framesOf(pieces);
  if (outOfOrder(frames)) return fail("the PDF sets its parts out of reading order");
  const ordered: Ordered[] = frames.flatMap((frame, index) => richLines(frame).map((line) => ({ line, frame: index })));

  const served = passage.tasks.map((number) => tasks.find((task) => task.number === number)).filter((task): task is ScannedTask => Boolean(task));
  const options = new Map<number, ParsedChoice[]>();
  const questions = new Map<number, PassageQuestion>();
  const used = new Set<Line>();
  const accounted: string[] = [];
  // Drawn table borders around the options and the cells of an answer grid are not a drawing.
  const masks: Box[] = [];
  // A table of options fills the bands of its rows across the page, borders and all.
  const maskLines = (lines: Line[], margin: number) => {
    const all = lines.flatMap((line) => line.pieces);
    const page = all[0]?.page;
    if (page === undefined) return;
    masks.push({
      page,
      left: 0,
      top: Math.min(...all.map((piece) => piece.top)) - margin,
      right: 10_000,
      bottom: Math.max(...all.map((piece) => piece.top + piece.height)) + margin,
    });
  };

  // A booklet's empty answer grid: "A B C D E F G H" over a column of the gaps' numbers.
  ordered.forEach(({ line }, index) => {
    const header = line.pieces.find((piece) => /^[A-HА-Д](\s+[A-HА-Д]){3,7}$/u.test(piece.text.trim()));
    if (!header) return;
    const isRowNumber = (piece: TextPiece) => served.some((task) => String(task.number) === piece.text.trim()) && piece.left < header.left + 12 && piece.left > header.left - 80;
    // The first gap's number can sit on the header's line.
    if (!line.pieces.every((piece) => piece === header || isRowNumber(piece))) return;
    const rows = ordered
      .slice(index + 1)
      .map((entry) => entry.line)
      .filter((candidate) => candidate.page === line.page && candidate.top > header.top && candidate.top - header.top < 160)
      .filter((candidate) => candidate.pieces.every(isRowNumber));
    if (rows.length < 2) return;
    [line, ...rows].forEach((item) => used.add(item));
    accounted.push(...line.pieces.map((piece) => piece.text), ...rows.flatMap((row) => row.pieces.map((piece) => piece.text)));
    maskLines([line, ...rows], 0);
    const page = header.page;
    masks.push({ page, left: Math.min(...rows.flatMap((row) => row.pieces.map((piece) => piece.left))) - 12, top: header.top - 12, right: header.left + header.width + 30, bottom: Math.max(...rows.flatMap((row) => row.pieces.map((piece) => piece.top + piece.height))) + 16 });
  });

  // "23 A early B former C past D preceded", on one line or running onto the next.
  ordered.forEach(({ line }, index) => {
    if (used.has(line)) return;
    const head = line.pieces[0]?.text.match(/^\s*(\d{1,2})\s+(\S+)\s*$/) ?? line.pieces[0]?.text.match(/^\s*(\d{1,2})\s*$/);
    const task = served.find((candidate) => candidate.number === Number(head?.[1]) && !candidate.regions.length && !options.has(candidate.number));
    if (!head || !task || task.kind !== "single") return;
    // A sentence with its own gap ("Mónica dijo que _____ …") set beside the row makes it a
    // question with its options, read below with the questions.
    const frameOf = ordered[index]?.frame;
    const sentenceBeside = ordered.some(
      (entry) => entry.frame !== frameOf && !used.has(entry.line) && entry.line.page === line.page && Math.abs(entry.line.top - line.top) < 40 && /_{3,}/.test(entry.line.pieces.map((piece) => piece.text).join(" ")),
    );
    if (sentenceBeside) return;
    const items: { label: string; pieces: TextPiece[] }[] = [];
    const flat = [...line.pieces];
    const lines = [line];
    const firstLabel = head[2];
    const rest = flat.slice(1);
    if (firstLabel) items.push({ label: firstLabel, pieces: [] });
    // "6 Welche Aussage …" opens a question, not a row of options.
    if (!firstLabel && rest.length && rest[0]?.text.trim() !== task.labels[0]) return;
    rest.forEach((piece) => {
      const expected = task.labels[items.length];
      if (expected && piece.text.trim() === expected && labelAt(piece, line)) items.push({ label: expected, pieces: [] });
      else items.at(-1)?.pieces.push(piece);
    });
    // The row runs on, or the PDF sets the table a column at a time ("28 A historisch", "B
    // historische", "C …"): the next lines of the frame that start with the next label.
    const frame = ordered[index]?.frame;
    ordered.slice(index + 1).every((entry) => {
      const next = entry.line;
      const expected = task.labels[items.length];
      if (!expected || entry.frame !== frame || used.has(next) || /^\s*\d/.test(next.pieces[0]?.text ?? "")) return false;
      const continues = next.pieces[0]?.text.trim() === expected;
      if (!continues) return false;
      next.pieces.forEach((piece) => {
        const label = task.labels[items.length];
        if (label && piece.text.trim() === label && labelAt(piece, next)) items.push({ label, pieces: [] });
        else items.at(-1)?.pieces.push(piece);
      });
      lines.push(next);
      return true;
    });
    if (items.map((item) => item.label).join("") !== task.labels.join("") || items.some((item) => !item.pieces.length) || items[0]?.label !== task.labels[0]) return;
    lines.forEach((item) => used.add(item));
    maskLines(lines, 14);
    const choices = items.map((item) => ({ label: item.label, text: withoutWholeStyle(tidy(richJoin(item.pieces))) }));
    options.set(task.number, choices);
    accounted.push(String(task.number), ...choices.map((choice) => `${choice.label} ${plainText(choice.text)}`));
  });

  // A table of the gaps' options in columns: "28 A historisch   29 A ist …" and the rows "B …",
  // "C …", "D …" under it.
  ordered.forEach(({ line }, index) => {
    if (used.has(line)) return;
    const heads = line.pieces.filter((piece) => served.some((task) => String(task.number) === piece.text.trim() && !task.regions.length && !options.has(task.number)));
    if (heads.length < 2 || line.pieces[0] !== heads[0]) return;
    const columns = heads.map((head, column) => ({ task: served.find((task) => String(task.number) === head.text.trim()) as ScannedTask, left: head.left, right: heads[column + 1]?.left ?? Number.POSITIVE_INFINITY }));
    const table = [line, ...ordered.slice(index + 1, index + 9).map((entry) => entry.line).filter((candidate) => candidate.page === line.page && candidate.top > line.top && candidate.top - line.top < 220)];
    const parsed = columns.map((column) => {
      const items: { label: string; pieces: TextPiece[] }[] = [];
      table.forEach((row) => {
        row.pieces
          .filter((piece) => piece.left >= column.left && piece.left < column.right && !heads.includes(piece))
          .forEach((piece) => {
            const expected = column.task.labels[items.length];
            if (expected && piece.text.trim() === expected) items.push({ label: expected, pieces: [] });
            else items.at(-1)?.pieces.push(piece);
          });
      });
      return { column, items };
    });
    const complete = parsed.every(({ column, items }) => items.map((item) => item.label).join("") === column.task.labels.join("") && items.every((item) => item.pieces.length));
    if (!complete) return;
    const rowsUsed = table.filter((row) => row.pieces.some((piece) => parsed.some(({ items }) => items.some((item) => item.pieces.includes(piece)))));
    const covered = new Set([...heads, ...parsed.flatMap(({ items }) => items.flatMap((item) => item.pieces))]);
    const labelsCovered = rowsUsed.flatMap((row) => row.pieces).filter((piece) => !covered.has(piece));
    if (labelsCovered.some((piece) => !/^[A-HА-Д]$/u.test(piece.text.trim()))) return;
    rowsUsed.forEach((row) => used.add(row));
    maskLines(rowsUsed, 14);
    parsed.forEach(({ column, items }) => {
      const choices = items.map((item) => ({ label: item.label, text: withoutWholeStyle(tidy(richJoin(item.pieces))) }));
      options.set(column.task.number, choices);
      accounted.push(String(column.task.number), ...choices.map((choice) => `${choice.label} ${plainText(choice.text)}`));
    });
  });

  // Texts that are themselves the options (the ads "A" to "H" a situation is matched with): a bold
  // label starting a line, in order, each followed by its bold heading.
  const blocks = (task: ScannedTask): ParsedChoice[] | undefined => {
    const found: ParsedChoice[] = [];
    ordered.forEach(({ line }, index) => {
      const label = task.labels[found.length];
      const first = line.pieces[0];
      if (!label || !first || used.has(line) || !bold(first)) return;
      const head = first.text.trim();
      if (fold(head.slice(0, 1)) !== fold(label) || (head.length > 1 && head[1] !== " ")) return;
      // The heading may be set as a frame of its own beside the label.
      const following = ordered.slice(index + 1, index + 4).filter((entry) => entry.line.page === line.page && !used.has(entry.line));
      const heading = [line, ...following.map((entry) => entry.line)].reduce<{ lines: Line[]; open: boolean }>(
        (state, current, position) => (state.open && (position === 0 || current.pieces.every(bold)) ? { lines: [...state.lines, current], open: true } : { ...state, open: false }),
        { lines: [], open: true },
      ).lines;
      // A statement runs on under its text ("B Estoy decidido … Yo prefiero," then "antes de
      // llamar…", Spanish 2023 demo): the frame's next lines set at its text's margin.
      const textLeft = line.pieces[1]?.left;
      const frame = ordered[index]?.frame;
      const runOn =
        textLeft === undefined || heading.length > 1
          ? []
          : ordered.slice(index + 1).reduce<{ lines: Line[]; open: boolean }>(
              (state, entry) => {
                const lead = entry.line.pieces[0];
                const open = state.open && entry.frame === frame && entry.line.page === line.page && !used.has(entry.line) && !!lead && Math.abs(lead.left - textLeft) <= RUN_ON_MARGIN;
                return open ? { lines: [...state.lines, entry.line], open } : { ...state, open: false };
              },
              { lines: [], open: true },
            ).lines;
      const pieces = [...heading, ...runOn].flatMap((item) => item.pieces).filter((piece) => piece !== first);
      const rest = head.slice(1).trim();
      const text = plainText(richJoinLines([rest, ...[...heading, ...runOn].map((item) => plainText(richJoin(item.pieces.filter((piece) => piece !== first))))].filter(Boolean)));
      const fallback = following[0] ? plainText(richJoin(following[0].line.pieces)) : "";
      const chosen = pieces.length || rest ? text : fallback;
      if (chosen) found.push({ label, text: escapeText(chosen.replace(/\s+/g, " ").trim()) });
    });
    return found.length === task.labels.length ? found : undefined;
  };

  // A booklet's questions: "6" at the margin, the question, its options. A question ends where the
  // next one starts or the frame ends.
  const pending = served.filter((task) => !task.regions.length && !options.has(task.number) && task.kind !== "open");
  const startOf = (entry: Ordered, task: ScannedTask) => {
    const first = entry.line.pieces[0];
    if (!first || used.has(entry.line)) return false;
    const match = first.text.match(/^\s*(\d{1,2})\s*\.?\s*$/);
    // The number may stand in a frame of its own, its sentence in the next one.
    const next = ordered[ordered.indexOf(entry) + 1];
    const alone = entry.line.pieces.length === 1 && next && next.frame !== entry.frame && next.line.page === entry.line.page && Math.abs(next.line.top - entry.line.top) < 30;
    return Number(match?.[1]) === task.number && (entry.line.pieces.length > 1 || Boolean(alone));
  };
  const parseQuestion = (task: ScannedTask, block: Line[], whole = false) =>
    parseTask(
      { start: { number: task.number, piece: { kind: "text", page: 0, top: -1, left: 0, width: 0, height: 0, text: "" }, from: 0 }, texts: block.flatMap((line) => line.pieces).slice(whole ? 0 : 1), images: [] },
      new Map(),
      { shape: { kind: task.kind === "groups" ? "single" : task.kind, options: task.labels, rows: task.rows }, join: richJoin, lines: richLines, labelAt, joinLines: richJoinLines },
    );
  // A sentence on the left and its options beside it in a frame of their own, a grid of
  // labels ("28 Estoy a dieta… sigo _____" | "A de  C a" over "B en  D sin"): the sentence is the
  // question's own lines, the options are the label lines of the other frame set beside them,
  // down to the next question's line.
  const besideOptions = (task: ScannedTask, numbered: Line[], start: number): { lines: Line[]; parsed: ReturnType<typeof parseQuestion> } | undefined => {
    const numberLine = numbered[0];
    if (!numberLine) return undefined;
    // A number alone in its frame: the sentence is the frame that follows it.
    const startFrame = ordered[start]?.frame;
    const sentenceFrame =
      numberLine.pieces.length === 1
        ? ordered.slice(start + 1, start + 8).find((entry) => entry.frame !== startFrame && !task.labels.includes(entry.line.pieces[0]?.text.trim() ?? ""))?.frame
        : undefined;
    const block =
      sentenceFrame === undefined
        ? numbered
        : [numberLine, ...ordered.slice(start + 1).filter((entry) => entry.frame === sentenceFrame && !used.has(entry.line)).map((entry) => entry.line)];
    const [head] = block;
    if (!head) return undefined;
    const nextTop = Math.min(
      ...ordered
        .filter((entry) => entry.line.page === head.page && entry.line.top > head.top + 4 && pending.some((other) => other !== task && startOf(entry, other)))
        .map((entry) => entry.line.top),
      Number.POSITIVE_INFINITY,
    );
    const bottom = Math.max(nextTop, ...block.map((line) => line.top + 4));
    // The grid may share the question's line ("29 Chicos… A algunos C alguien"): it starts at the
    // first bold label set apart from the words before it.
    const own = block.flatMap((line, index) => (index === 0 ? line.pieces.slice(1) : line.pieces));
    const firstLabel = head.pieces
      .slice(1)
      .find((piece, index) => task.labels.includes(piece.text.trim()) && piece.runs?.every((run) => run.bold) && piece.left - ((head.pieces[index]?.left ?? 0) + (head.pieces[index]?.width ?? 0)) > 20);
    const column = firstLabel ? firstLabel.left - 4 : Math.max(...own.map((piece) => piece.left + piece.width)) + 4;
    const beside = ordered
      .map((entry) => entry.line)
      .filter((line) => !used.has(line) && !block.includes(line) && line.page === head.page && line.top >= head.top - 25 && line.top < bottom - 4)
      .filter((line) => task.labels.includes(line.pieces[0]?.text.trim() ?? "") && (line.pieces[0]?.left ?? 0) >= column);
    const optionPieces = [...own.filter((piece) => piece.left >= column), ...beside.flatMap((line) => line.pieces)];
    // The number may share its frame with the options' column, the sentence a frame of its own
    // left of it, down to the next question.
    const sentence = own.some((piece) => piece.left < column)
      ? []
      : ordered
          .map((entry) => entry.line)
          .filter((line) => !used.has(line) && !block.includes(line) && line.page === head.page && line.top >= head.top - 4 && line.top < bottom - 4)
          .filter((line) => line.pieces.every((piece) => piece.left + piece.width <= column + 2) && !task.labels.includes(line.pieces[0]?.text.trim() ?? ""));
    const promptPieces = [...own.filter((piece) => piece.left < column), ...sentence.flatMap((line) => line.pieces)];
    // A question of a line or a few, not a text beside a list.
    if (!optionPieces.length || !promptPieces.length || promptPieces.some((piece) => piece.left + piece.width > column + 2) || richLines(promptPieces).length > 4) return undefined;
    const marker: TextPiece = { kind: "text", page: head.page, top: head.top - 40, left: column + 4, width: 1, height: 10, text: "·" };
    const parsed = parseQuestion(task, [{ ...head, pieces: [marker, ...optionPieces] }], true);
    const prompt = richJoinLines(richLines(promptPieces).map((line) => richJoin(line.pieces)));
    return { lines: [...block, ...beside, ...sentence], parsed: { ...parsed, prompt } };
  };
  // A question's options do not end in the next question's number ("… remplies 29").
  const besideClean = (choices: ParsedChoice[]) =>
    choices.every((item) => {
      const trailing = Number(plainText(item.text).trim().match(/\s(\d{1,2})$/)?.[1]);
      return !served.some((other) => other.number === trailing);
    });
  pending.forEach((task) => {
    const start = ordered.findIndex((entry) => startOf(entry, task));
    if (start < 0) return;
    // A question's own frame, and the options' labels set as frames of their own beside it.
    const blockOf = (labelFrames: boolean) => {
      const block: Line[] = [];
      for (const entry of ordered.slice(start)) {
        if (block.length && (used.has(entry.line) || pending.some((other) => other !== task && startOf(entry, other)))) break;
        if (block.length && entry.frame !== ordered[start]?.frame && !(labelFrames && /^[A-HА-Д]$/u.test(entry.line.pieces[0]?.text.trim() ?? ""))) break;
        block.push(entry.line);
      }
      return block;
    };
    const fits = (parsed: ReturnType<typeof parseQuestion>) =>
      !parsed.warnings.length &&
      /\p{L}/u.test(plainText(parsed.prompt)) &&
      parsed.options.map((item) => item.label).join("") === task.labels.join("") &&
      parsed.options.every((item) => item.text) &&
      besideClean(parsed.options);
    // A situation matched with the texts of the passage prints no options of its own.
    const elsewhere = blocks(task);
    const own = blockOf(false);
    const ownParsed = parseQuestion(task, own);
    const wide = blockOf(true);
    const wideParsed = parseQuestion(task, wide);
    const beside = besideOptions(task, own, start);
    const chosen = fits(ownParsed)
      ? { block: own, parsed: ownParsed, options: undefined }
      : fits(wideParsed)
        ? { block: wide, parsed: wideParsed, options: undefined }
        : elsewhere && !ownParsed.options.length && !ownParsed.warnings.length && besideClean(elsewhere)
          ? { block: own, parsed: ownParsed, options: elsewhere }
          : beside && fits(beside.parsed)
            ? { block: beside.lines, parsed: beside.parsed, options: undefined }
            : undefined;
    if (!chosen) return;
    chosen.block.forEach((line) => used.add(line));
    const prompt = withoutWholeStyle(tidy(chosen.parsed.prompt));
    const choices = chosen.parsed.options.map((item) => ({ ...item, text: withoutWholeStyle(tidy(item.text)) }));
    // Numbers alone ("2 3", the next advertisements' numbers on the row that starts with this
    // task's) are no question; the task asks only what the passage's heading asks.
    questions.set(task.number, { prompt: /\p{L}/u.test(plainText(prompt)) ? prompt : "", options: chosen.options ?? choices });
    accounted.push(String(task.number), plainText(prompt), ...choices.map((choice) => `${choice.label} ${plainText(choice.text)}`));
  });

  // A list of options for the gaps: "A …", "B …" in order at one margin, an option running on
  // onto lines set under its text.
  // As many letters as the list prints: the keys alone may name fewer.
  const firstLabel = served.find((task) => task.labels.length >= 4)?.labels[0];
  const alphabet = firstLabel === "A" ? Array.from("ABCDEFGH") : firstLabel === "А" ? Array.from("АБВГДЕЖЗ") : [];
  let shared: ParsedChoice[] | undefined;
  const listStart = ordered.findIndex(({ line }) => !used.has(line) && line.pieces[0]?.text.trim() === alphabet[0] && line.pieces.length > 1 && labelAt(line.pieces[0], line));
  // A list printed once; a grid of options beside each question repeats its first letter.
  const listStarts = ordered.filter(({ line }) => !used.has(line) && line.pieces[0]?.text.trim() === alphabet[0] && line.pieces.length > 1 && labelAt(line.pieces[0], line)).length;
  if (listStart >= 0 && alphabet.length) {
    const labelLeft = ordered[listStart]?.line.pieces[0]?.left ?? 0;
    const items: { label: string; lines: TextPiece[][]; textLeft: number }[] = [];
    const listLines: Line[] = [];
    // Each item starts at the label's margin; another column's lines may come between two items,
    // an item's own next lines follow it in its frame, set under its text.
    let position = listStart;
    while (position >= 0 && items.length < alphabet.length) {
      const expected = alphabet[items.length];
      const at = ordered.findIndex(
        (entry, entryIndex) =>
          entryIndex >= position && !used.has(entry.line) && entry.line.pieces[0]?.text.trim() === expected && Math.abs((entry.line.pieces[0]?.left ?? 0) - labelLeft) <= 6 && entry.line.pieces.length > 1,
      );
      const entry = ordered[at];
      if (at < 0 || !entry || (items.length && at - position > 12)) break;
      const textLeft = entry.line.pieces[1]?.left ?? labelLeft;
      const item = { label: expected ?? "", lines: [entry.line.pieces.slice(1)], textLeft };
      listLines.push(entry.line);
      position = at + 1;
      for (const next of ordered.slice(at + 1)) {
        const first = next.line.pieces[0];
        if (next.frame !== entry.frame || used.has(next.line) || !first || first.left < textLeft - 6 || first.left <= labelLeft + 4) break;
        item.lines.push(next.line.pieces);
        listLines.push(next.line);
        position += 1;
      }
      items.push(item);
    }
    if (items.length >= 3 && (listStarts === 1 || items.length > 4)) {
      listLines.forEach((line) => used.add(line));
      shared = items.map((item) => ({ label: item.label, text: withoutWholeStyle(richJoinLines(item.lines.map(richJoin))) }));
      accounted.push(...shared.map((choice) => `${choice.label} ${plainText(choice.text)}`));
      // The printed list is the gaps' options, even where the key alone suggested fewer letters.
      const labels = shared.map((choice) => choice.label);
      served
        .filter((task) => !task.regions.length && !options.has(task.number) && !questions.has(task.number) && task.kind === "single" && task.labels.every((label, position) => labels[position] === label) && labels.includes(task.keyText))
        .forEach((task) => options.set(task.number, shared ?? []));
    }
  }

  // The rest is the text itself, frame by frame.
  const byFrame = new Map<number, Line[]>();
  ordered.filter(({ line }) => !used.has(line)).forEach(({ line, frame }) => byFrame.set(frame, [...(byFrame.get(frame) ?? []), line]));
  const text = [...byFrame.values()].flatMap(paragraphs).map(tidy).filter(Boolean).join("\n");
  const ours = letters([plainText(text), ...accounted].join(" "));
  const printed = letters(pieces.map((piece) => piece.text).join(" "));
  if (ours !== printed) {
    if (process.env.NMT_LETTERS_DEBUG) console.error("LETTERS", JSON.stringify(plainText(text)).slice(0, 3000), "\nPRINT", JSON.stringify(pieces.map((piece) => piece.text).join(" ")).slice(0, 3000));
    return fail("letters of the transcription differ from the print");
  }
  return { ok: true, passage: { text, images, options, questions, ...(shared ? { shared } : {}) }, boxes: [...boxes, ...masks], masks };
};
