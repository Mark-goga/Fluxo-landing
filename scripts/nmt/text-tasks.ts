// An official task of any subject as text, the way history is transcribed (parse-tasks.ts), with
// its shape taken from the report's tables (scan-tasks.ts). The text is used only when it is
// provably the whole task: every letter and digit printed in the task's area is in the
// transcription and nothing else is, no option is missing, no formula is set in several storeys,
// no symbol font stands in for a letter, and nothing is drawn besides the text and the pictures
// (ink.ts). Otherwise the task is shown as printed, and the reason is reported.
import type { ImagePiece, TextPiece } from "./layout";
import { answerGridPieces, isDecoration, isNoise, parseTask, type Line, type ParsedChoice, type ParsedTask, type Shape } from "./parse-tasks";
import { boxOf, type Box, type Rule } from "./ink";
import { withFractions } from "./fractions";
import { cellText, splitAtRules, tableHtml, tablesOf, type Table } from "./tables";
import { labelAt, plainText, richJoin, richJoinLines, richLines, splitRuns, tidy, withoutWholeStyle } from "./rich";
import { escapeText } from "../../src/data/nmt-official/rich-text";
import type { Region, ScannedTask } from "./scan-tasks";
import { withLabelsApart, withLabelsInScript } from "./labels";

export const inRegions = (piece: { page: number; top: number; height: number }, regions: Region[]) =>
  regions.some((region) => region.page === piece.page && piece.top + piece.height / 2 > region.top && piece.top + piece.height / 2 < region.bottom);

// Fonts whose characters are symbols: a letter from them ("p" for π) is not the letter it shows.
export const SYMBOL_FONT = /Symbol|Math|MT Extra|Wingdings|Webdings|Euclid/i;
// Characters a text layer gives for a glyph it cannot name.
export const UNREADABLE = /[\uE000-\uF8FF\uFFFD\u0000-\u0008\u000B\u000C\u000E-\u001F]/u;

export type TextTask = { prompt: string; columns?: { rows?: string; options?: string }; parsed: ParsedTask };
// `tables`: how many drawn tables the text holds, so their rules are not taken for a drawing.
export type Transcription = { ok: true; task: TextTask; boxes: Box[]; tables: number } | { ok: false; reason: string; boxes: Box[] };

// The task's number leaves its first line: "1" in bold and ". Звук…" after it, or "16 KoKo NYC".
// A numerator set above that line ("Скоротіть дріб" and a fraction) may be the highest piece; the
// number is the first piece of a line within a line's height of the top.
export const withoutNumber = (texts: TextPiece[], number: number): TextPiece[] => {
  const first = [...texts].sort((a, b) => a.page - b.page || a.top - b.top || a.left - b.left)[0];
  const pattern = new RegExp(`^\\s*${number}\\s*\\.?\\s*`);
  const lines = richLines(texts);
  const lead = lines
    .filter((line) => first && line.page === first.page && line.top <= first.top + first.height * 1.5)
    .map((line) => line.pieces[0])
    .find((piece) => piece && pattern.test(piece.text));
  if (!lead) return texts;
  const rest = lead.text.replace(pattern, "");
  if (!rest.trim()) return texts.filter((piece) => piece !== lead);
  const runs = lead.runs ?? [{ text: lead.text, bold: false, italic: false }];
  let cut = lead.text.length - rest.length;
  const kept = runs
    .map((run) => {
      const drop = Math.min(cut, run.text.length);
      cut -= drop;
      return { ...run, text: run.text.slice(drop) };
    })
    .filter((run) => run.text);
  const left = lead.left + (lead.width * (lead.text.length - rest.length)) / lead.text.length;
  return texts.map((piece) => (piece === lead ? { ...lead, text: rest, runs: kept, left, width: lead.left + lead.width - left } : piece));
};

// Where the task's number is printed, so a task shown as printed shows it once: the page puts
// "№ 7" over the picture of the task.
export const numberBoxes = (texts: TextPiece[], number: number): Box[] => {
  const own = splitRuns(texts);
  const after = withoutNumber(own, number);
  const lead = own.find((piece) => !after.includes(piece));
  if (!lead) return [];
  const rest = after.find((piece) => !own.includes(piece));
  // pdftohtml's box of "13. " runs on over its trailing space into the first letter of the text
  // after it ("Проаналізуйте" lost its "П", geography 2026-1, № 13): the box stops where the
  // next piece of its line starts.
  const next = own
    .filter((piece) => piece !== lead && piece.page === lead.page && piece.left > lead.left && piece.top < lead.top + lead.height && piece.top + piece.height > lead.top)
    .map((piece) => piece.left + ((piece.text.length - piece.text.trimStart().length) * piece.width) / Math.max(1, piece.text.length))
    .reduce<number>((nearest, left) => Math.min(nearest, left), Number.POSITIVE_INFINITY);
  const right = Math.min(rest ? rest.left : lead.left + lead.width, next - 1.5);
  return [{ page: lead.page, left: lead.left - 2, top: lead.top - 2, right: right + 1, bottom: lead.top + lead.height + 2 }];
};

// The headings of a matching task's two columns ("Числовий вираз", "Проміжок"): a line in
// italics or bold right above the first row, its pieces over the column of rows or of options;
// or, where the options are listed under the rows, a second such line right above the options.
const columnHeadings = (lines: Line[], shape: Shape): { pieces: TextPiece[]; rows?: string; options?: string } | undefined => {
  if (shape.kind !== "match") return undefined;
  const isRow = (piece: TextPiece) => shape.rows.includes(piece.text.trim().replace(/[.)]$/, ""));
  const isOption = (piece: TextPiece) => shape.options.includes(piece.text.trim());
  const styled = (line: Line | undefined) => !!line && line.pieces.every((piece) => (piece.runs ?? []).every((run) => run.italic || run.bold)) && !line.pieces.some((piece) => isRow(piece) || isOption(piece));
  const firstRowLine = lines.findIndex((line) => line.pieces.some(isRow));
  const rowLabel = lines[firstRowLine]?.pieces.find(isRow);
  if (!rowLabel) return undefined;
  const above = lines[firstRowLine - 1];
  const optionLabel = lines.slice(firstRowLine).flatMap((line) => line.pieces).find((piece) => isOption(piece) && piece.left > rowLabel.left + 60);
  const rowsAbove = styled(above) && (lines[firstRowLine]?.top ?? 0) - (above?.top ?? 0) <= 50 ? above : undefined;
  // Options under the rows: the line right above the first option's line.
  const firstOptionLine = lines.findIndex((line, index) => index > firstRowLine && line.pieces[0] !== undefined && isOption(line.pieces[0]));
  const optionsAbove = !optionLabel && firstOptionLine > 0 && styled(lines[firstOptionLine - 1]) && (lines[firstOptionLine]?.top ?? 0) - (lines[firstOptionLine - 1]?.top ?? 0) <= 50 ? lines[firstOptionLine - 1] : undefined;
  if (!rowsAbove && !optionsAbove) return undefined;
  const split = optionLabel ? optionLabel.left - 20 : Number.POSITIVE_INFINITY;
  const rows = rowsAbove?.pieces.filter((piece) => piece.left < split) ?? [];
  const options = [...(rowsAbove?.pieces.filter((piece) => piece.left >= split) ?? []), ...(optionsAbove?.pieces ?? [])];
  return {
    pieces: [...(rowsAbove?.pieces ?? []), ...(optionsAbove?.pieces ?? [])],
    ...(rows.length ? { rows: plainText(richJoin(rows)) } : {}),
    ...(options.length ? { options: plainText(richJoin(options)) } : {}),
  };
};

// Rows marked inside the question's own text: "(1)навіть заходити… (2)закінчивши" with "цифра
// позначає наступне слово". A row is the word after its number.
const inlineRows = (prompt: string, labels: string[]): ParsedChoice[] | undefined => {
  const plain = plainText(prompt);
  const rows = labels.map((label) => {
    const match = plain.match(new RegExp(`\\(${label}\\)\\s*([\\p{L}’'ʼ-]+)`, "u"));
    return match?.[1] ? { label, text: escapeText(match[1]) } : undefined;
  });
  return labels.length && rows.every(Boolean) ? (rows as ParsedChoice[]) : undefined;
};

export const letters = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]/gu) ?? []).sort().join("");

// Letters and digits that one side has and the other lacks, for the report.
export const difference = (printed: string, ours: string) => {
  const count = (text: string) => Array.from(text).reduce((map, char) => map.set(char, (map.get(char) ?? 0) + 1), new Map<string, number>());
  const a = count(printed);
  const b = count(ours);
  const missing = [...a].flatMap(([char, n]) => (n > (b.get(char) ?? 0) ? [`${char}×${n - (b.get(char) ?? 0)}`] : []));
  const extra = [...b].flatMap(([char, n]) => (n > (a.get(char) ?? 0) ? [`${char}×${n - (a.get(char) ?? 0)}`] : []));
  return `missing ${missing.slice(0, 8).join(" ") || "none"}, extra ${extra.slice(0, 8).join(" ") || "none"}`;
};

// Two pieces of one line over each other: a fraction, a limit, a column vector.
// A shape read off the page (ink.ts) may sit inside a label's box that pdftohtml drew too wide
// ("А " over the shapes after it); it is no storey of a formula.
const SHAPES = /^[△○□◇⏢]$/u;
const stacked = (lines: Line[]) =>
  lines.some((line) =>
    line.pieces.some((piece, index) =>
      !SHAPES.test(piece.text.trim()) &&
      line.pieces.slice(index + 1).some((other) =>
        !SHAPES.test(other.text.trim()) && Math.min(piece.left + piece.width, other.left + other.width) - Math.max(piece.left, other.left) > 3 && Math.abs(piece.top - other.top) > 3),
    ),
  );

// A picture inside a line of text is a formula set as a picture.
const inlinePicture = (images: ImagePiece[], lines: Line[]) =>
  images.some(
    (image) =>
      image.height < 30 ||
      lines.some(
        (line) =>
          line.page === image.page &&
          line.pieces.some((piece) => piece.left + piece.width <= image.left + 4 && piece.top < image.top + image.height && piece.top + piece.height > image.top) &&
          line.pieces.some((piece) => piece.left >= image.left + image.width - 4 && piece.top < image.top + image.height && piece.top + piece.height > image.top),
      ),
  );

// A table in the task, read for what it is: the options set out in its columns under their
// labels ("А", "Б"… over a picture and its caption), the options as its rows (a label in the first
// cell), or data the question is about. The first two give the options; every table but the
// first kind stays in the question as a table.
// `grids`: tables with nothing in any cell, the booklet's grid to mark the answer in (math 2026-2,
// № 18): not part of the task, never shown.
type TableRead = { options: ParsedChoice[]; rows: ParsedChoice[]; labelled: ParsedChoice[]; html: Table[]; pictures: Table[]; grids: Table[]; crowded?: boolean };

export const isEmptyTable = (table: Table) => table.cells.every((cell) => !cell.images.length && !cell.pieces.some((piece) => piece.text.trim()));

const readTables = (tables: Table[], task: ScannedTask): TableRead => {
  const read: TableRead = { options: [], rows: [], labelled: [], html: [], pictures: [], grids: [] };
  tables.forEach((table) => {
    if (isEmptyTable(table)) {
      read.grids.push(table);
      return;
    }
    const header = table.cells.filter((cell) => cell.row === 0);
    const headerLabels = header.map((cell) => plainText(cellText(cell)).trim());
    const across = (labels: string[]) => labels.length > 0 && table.rowCount >= 2 && header.length === labels.length && header.every((cell) => cell.columns === 1 && !cell.images.length) && headerLabels.every((label, index) => label === labels[index]);
    const target = across(task.labels) ? read.options : across(task.rows) ? read.rows : undefined;
    if (target) {
      // A picture goes to the column it stands in, even in a cell drawn over two columns.
      const pictures = table.cells.filter((other) => other.row > 0).flatMap((other) => other.images);
      const columnOf = (image: ImagePiece) => header.findIndex((cell, index) => image.left + image.width / 2 < (header[index + 1] ? (cell.box.right + (header[index + 1]?.box.left ?? cell.box.right)) / 2 : Number.POSITIVE_INFINITY));
      header.forEach((cell, index) => {
        const below = table.cells.filter((other) => other.row > 0 && other.column === cell.column && other.columns === 1);
        const own = pictures.filter((image) => columnOf(image) === index);
        target.push({ label: headerLabels[index] ?? "", text: below.map(cellText).filter(Boolean).join(" "), ...(own[0] ? { image: own[0] } : {}) });
      });
      if (pictures.some((image) => pictures.filter((other) => columnOf(other) === columnOf(image)).length > 1)) read.crowded = true;
      return;
    }
    // Pictures in cells stay pictures, each with the words of its cell as its caption.
    if (table.cells.some((cell) => cell.images.length)) {
      read.pictures.push(table);
      return;
    }
    const first = table.cells.filter((cell) => cell.column === 0 && cell.columns === 1);
    const firstLabels = first.map((cell) => plainText(cellText(cell)).trim());
    const body = firstLabels[0] !== undefined && !task.labels.includes(firstLabels[0]) ? first.slice(1) : first;
    const bodyLabels = body.map((cell) => plainText(cellText(cell)).trim());
    if (!read.labelled.length && table.columnCount >= 2 && bodyLabels.length === task.labels.length && bodyLabels.every((label, index) => label === task.labels[index])) {
      // An option is named by its row's first cell when that tells the options apart, by the
      // whole row otherwise ("зменшився; зменшилася").
      const cellsOf = (cell: (typeof body)[number]) => table.cells.filter((other) => other.row === cell.row && other.column > 0).sort((a, b) => a.column - b.column);
      const firsts = body.map((cell) => plainText(cellText(cellsOf(cell)[0] ?? cell)));
      const distinct = new Set(firsts).size === firsts.length;
      read.labelled.push(
        ...body.map((cell, index) => ({
          label: task.labels[index] ?? "",
          text: (distinct ? cellsOf(cell).slice(0, 1) : cellsOf(cell)).map(cellText).join("; "),
        })),
      );
    }
    read.html.push(table);
  });
  return read;
};

// `shared`: the options a passage prints once for the tasks that ask about it ("A Verkäufer…,
// B Guppys…" for the situations 11–16), used when the task's own area has none. `rules`: the
// lines drawn in the task's area (ink.ts), for its tables.
export const transcribeTask = (task: ScannedTask, pageTexts: TextPiece[], pageImages: ImagePiece[], shared?: ParsedChoice[], rules: Rule[] = []): Transcription => {
  const images = pageImages.filter((image) => !isDecoration(image) && inRegions(image, task.regions));
  const own = withLabelsInScript(pageTexts.filter((piece) => !isNoise(piece) && inRegions(piece, task.regions)), [...task.labels, ...task.rows]);
  const raw = withLabelsApart(withLabelsApart(own, task.labels), task.rows);
  const boxes = [...raw.map(boxOf), ...images.map(boxOf)];
  const fail = (reason: string): Transcription => ({ ok: false, reason, boxes });
  if (!task.regions.length) return fail("no area of its own");
  if (task.kind === "groups") return fail("three columns of options");
  const unreadable = raw.find((piece) => UNREADABLE.test(piece.text));
  if (unreadable) return fail(`unreadable character in "${unreadable.text.trim()}"`);
  const symbol = raw.find((piece) => SYMBOL_FONT.test(piece.font ?? "") && /[A-Za-z]/.test(piece.text));
  if (symbol) return fail(`symbol font letter "${symbol.text.trim()}"`);
  const original = splitAtRules(withoutNumber(splitRuns(raw), task.number), rules);
  const texts = withFractions(original);
  const tables = tablesOf(rules, texts, images);
  const read = readTables(tables, task);
  if (read.crowded) return fail("an option of several pictures");
  const taken = new Set(tables.filter((table) => !read.pictures.includes(table)).flatMap((table) => table.cells.flatMap((cell) => cell.pieces)));
  const takenImages = new Set(tables.filter((table) => !read.pictures.includes(table)).flatMap((table) => table.cells.flatMap((cell) => cell.images)));
  const rest = texts.filter((piece) => !taken.has(piece));
  const restImages = images.filter((image) => !takenImages.has(image));
  const fromTable = new Set([...read.options, ...read.labelled].map((item) => item.label));
  const rowsFromTable = new Set(read.rows.map((item) => item.label));
  const sharedLabels = shared?.map((item) => item.label) ?? [];
  const sharedFits = task.kind === "single" && sharedLabels.length >= 3 && task.labels.every((label, position) => sharedLabels[position] === label) && sharedLabels.includes(task.keyText);
  const ownLabels = texts.some((piece) => task.labels.includes(piece.text.trim()) && piece !== texts[0]);
  const useShared = sharedFits && !ownLabels;
  const options = useShared ? [] : task.labels.filter((label) => !fromTable.has(label));
  const rowLabels = task.rows.filter((label) => !rowsFromTable.has(label));
  const shape: Shape = { kind: useShared || (!options.length && !rowLabels.length) ? "open" : task.kind, options, rows: rowLabels };
  const allLines = richLines(rest);
  if (stacked(allLines)) {
    if (process.env.NMT_STACK_DEBUG) console.log(task.number, allLines.filter((line) => stacked([line])).map((line) => line.pieces.map((piece) => `${JSON.stringify(piece.text)}@${Math.round(piece.top)},${Math.round(piece.left)},w${Math.round(piece.width)},h${Math.round(piece.height)}`).join(" ")).join("\n   "));
    return fail("a formula set in several storeys");
  }
  if (inlinePicture(restImages, allLines)) return fail("a picture inside a line of text");
  const grid = answerGridPieces(allLines);
  // The grid's cells are drawn; they are blanked out with the grid's letters.
  if (grid.size) {
    const gridPieces = [...grid];
    const page = gridPieces[0]?.page ?? 0;
    boxes.push({
      page,
      left: Math.min(...gridPieces.map((piece) => piece.left)) - 12,
      top: Math.min(...gridPieces.map((piece) => piece.top)) - 12,
      right: Math.max(...gridPieces.map((piece) => piece.left + piece.width)) + 40,
      bottom: Math.max(...gridPieces.map((piece) => piece.top + piece.height)) + 16,
    });
  }
  const headings = columnHeadings(allLines, shape);
  const body = rest.filter((piece) => !headings?.pieces.includes(piece));
  const parse = (pieces: TextPiece[], pictures: ImagePiece[], parseShape: Shape) =>
    parseTask(
      { start: { number: task.number, piece: { kind: "text", page: 0, top: -1, left: 0, width: 0, height: 0, text: "" }, from: 0 }, texts: pieces, images: pictures },
      new Map(),
      { shape: parseShape, join: richJoin, lines: richLines, labelAt, joinLines: richJoinLines },
    );
  // A table kept as a table stands in the question where it is printed: the words above it, the
  // table, the words under it.
  const table = read.html[0];
  const isAbove = (piece: { page: number; top: number; height: number }) => !!table && (piece.page < table.page || (piece.page === table.page && piece.top + piece.height / 2 < table.top));
  const above = table ? body.filter(isAbove) : [];
  const aboveLabels = above.some((piece) => [...options, ...rowLabels].includes(piece.text.trim()));
  const split = !!table && read.html.length === 1 && !aboveLabels && above.length > 0 && above.length < body.length;
  const head = split ? parse(above, restImages.filter(isAbove), { kind: "open", options: [], rows: [] }) : undefined;
  const parsed = parse(split ? body.filter((piece) => !isAbove(piece)) : body, split ? restImages.filter((image) => !isAbove(image)) : restImages, shape);
  if (head?.warnings.length) return fail(head.warnings.join("; "));
  if (parsed.warnings.length) return fail(parsed.warnings.join("; "));
  const labelsOf = (items: ParsedChoice[]) => items.map((item) => item.label).join("");
  if (!useShared && labelsOf(parsed.options) !== shape.options.join("")) return fail(`labels ${labelsOf(parsed.options)}/${labelsOf(parsed.rows)} where the key needs ${shape.options.join("")}/${shape.rows.join("")}`);
  if (!useShared && parsed.rows.length && labelsOf(parsed.rows) !== shape.rows.join("")) return fail(`labels ${labelsOf(parsed.options)}/${labelsOf(parsed.rows)} where the key needs ${shape.options.join("")}/${shape.rows.join("")}`);
  // Rows the question marks in its own text, or pictures numbered inside one picture.
  const inline = !parsed.rows.length && task.rows.length ? inlineRows(parsed.prompt, task.rows) : undefined;
  const numberedPicture = !parsed.rows.length && !inline && task.rows.length > 0 && restImages.length === 1 && !rest.some((piece) => task.rows.includes(piece.text.trim().replace(/[.)]$/, "")));
  if (inline) parsed.rows = inline;
  else if (numberedPicture) parsed.rows = task.rows.map((label) => ({ label, text: "", onImage: true }));
  const byLabel = (labels: string[], items: ParsedChoice[]) => labels.map((label) => items.find((item) => item.label === label)).filter((item): item is ParsedChoice => Boolean(item));
  parsed.options = byLabel(task.labels, [...parsed.options, ...read.options, ...read.labelled]);
  parsed.rows = byLabel(task.rows, [...parsed.rows, ...read.rows]);
  if (!useShared && (labelsOf(parsed.options) !== task.labels.join("") || labelsOf(parsed.rows) !== task.rows.join("")))
    return fail(`labels ${labelsOf(parsed.options)}/${labelsOf(parsed.rows)} where the key needs ${task.labels.join("")}/${task.rows.join("")}`);
  // Only the letters, with a map or a drawing beside them: each letter is a mark on the picture
  // ("Якою буквою на карті позначено…").
  if (images.length && parsed.options.length && parsed.options.every((item) => !item.text && !item.image)) parsed.options = parsed.options.map((item) => ({ ...item, onImage: true }));
  const empty = [...parsed.options, ...parsed.rows].find((item) => !item.text && !item.image && !item.onImage);
  if (empty) return fail(`choice ${empty.label} is empty`);
  if (useShared) parsed.options = shared ?? [];
  const tablesHtml = read.html.map(tableHtml);
  const promptParts = split ? [tidy(head?.prompt ?? ""), ...tablesHtml, tidy(parsed.prompt)] : [tidy(parsed.prompt), ...tablesHtml];
  const prompt = withoutWholeStyle(promptParts.filter((part) => plainText(part).trim() || part.startsWith("<table>")).join(" "));
  if (plainText(prompt).trim().length < 3 && task.passage === undefined) return fail("no question text");
  // Every letter and digit printed in the area, less the labels, the number and the answer grid.
  const inPicture = (piece: TextPiece) =>
    images.some((image) => image.page === piece.page && piece.left + piece.width / 2 > image.left && piece.left + piece.width / 2 < image.left + image.width && piece.top + piece.height / 2 > image.top && piece.top + piece.height / 2 < image.top + image.height);
  // Counted on the pieces as printed, before fractions.ts put any together.
  const printed = letters(
    original
      .filter((piece) => !grid.has(piece) && !inPicture(piece))
      .map((piece) => piece.text)
      .join(" "),
  );
  // Options read from a table's rows are words of the table, counted with it.
  const counted = [...(useShared ? [] : parsed.options.filter((item) => !read.labelled.includes(item))), ...parsed.rows.filter((item) => !inline?.includes(item) && !item.onImage)];
  const ours = letters(
    [
      plainText(prompt),
      ...counted.map((item) => `${item.label} ${plainText(item.text)}`),
      ...[...(head?.images ?? []), ...parsed.images].map((image) => image.caption),
      headings?.rows ?? "",
      headings?.options ?? "",
    ].join(" "),
  );
  if (printed !== ours) return fail(`text differs from the print: ${difference(printed, ours)}`);
  const clean = (item: ParsedChoice) => ({ ...item, text: withoutWholeStyle(tidy(item.text)) });
  return {
    ok: true,
    task: {
      prompt,
      ...(headings && (headings.rows || headings.options) ? { columns: { ...(headings.rows ? { rows: headings.rows } : {}), ...(headings.options ? { options: headings.options } : {}) } } : {}),
      parsed: { ...parsed, prompt, images: [...(head?.images ?? []), ...parsed.images], options: parsed.options.map(clean), rows: parsed.rows.map(clean) },
    },
    boxes,
    tables: tables.length,
  };
};
