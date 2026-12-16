// A table printed in a task: its grid is drawn (the rules ink.ts finds), its cells hold text and
// pictures. A cell spans the grid's units no rule separates. A table is read only when its grid is
// a clean set of rectangles and every piece of text inside its frame falls into one cell.
import type { ImagePiece, TextPiece } from "./layout";
import type { Rule } from "./ink";
import { richJoin, richJoinLines, richLines, tidy } from "./rich";

export type Cell = { row: number; column: number; rows: number; columns: number; box: { left: number; right: number; top: number; bottom: number }; pieces: TextPiece[]; images: ImagePiece[] };
export type Table = { page: number; top: number; bottom: number; left: number; right: number; cells: Cell[]; rowCount: number; columnCount: number };

const NEAR = 4;

const centreIn = (piece: { left: number; top: number; width: number; height: number }, box: { left: number; right: number; top: number; bottom: number }) =>
  piece.left + piece.width / 2 > box.left && piece.left + piece.width / 2 < box.right && piece.top + piece.height / 2 > box.top && piece.top + piece.height / 2 < box.bottom;

// Positions closer than NEAR are one line of the grid.
const positions = (values: number[]) =>
  [...values]
    .sort((a, b) => a - b)
    .reduce<number[]>((all, value) => {
      const last = all.at(-1);
      return last !== undefined && value - last <= NEAR ? all : [...all, value];
    }, []);

const covers = (rule: Rule, at: number, from: number, to: number) => Math.abs(rule.at - at) <= NEAR && rule.from <= from + NEAR && rule.to >= to - NEAR;

export const tablesOf = (rules: Rule[], texts: TextPiece[], images: ImagePiece[]): Table[] => {
  const meets = (line: Rule, column: Rule) => line.page === column.page && column.at >= line.from - NEAR && column.at <= line.to + NEAR && line.at >= column.from - NEAR && line.at <= column.to + NEAR;
  // The rules that meet other rules at both ends, cut into grids: rules that meet are one table.
  const horizontal = rules.filter((rule) => rule.horizontal);
  const vertical = rules.filter((rule) => !rule.horizontal);
  const lines = horizontal.filter((line) => vertical.filter((column) => meets(line, column)).length >= 2);
  const columns = vertical.filter((column) => lines.filter((line) => meets(line, column)).length >= 2);
  const grids: { lines: Rule[]; columns: Rule[] }[] = [];
  const seen = new Set<Rule>();
  lines.forEach((start) => {
    if (seen.has(start)) return;
    const grid = { lines: [start], columns: [] as Rule[] };
    seen.add(start);
    const queue: Rule[] = [start];
    while (queue.length) {
      const rule = queue.shift() as Rule;
      const others = rule.horizontal ? columns.filter((column) => meets(rule, column)) : lines.filter((line) => meets(line, rule));
      others.forEach((other) => {
        if (seen.has(other)) return;
        seen.add(other);
        (other.horizontal ? grid.lines : grid.columns).push(other);
        queue.push(other);
      });
    }
    grids.push(grid);
  });
  return grids.flatMap(({ lines: gridH, columns: gridV }) => {
    const page = gridH[0]?.page ?? 0;
    if (gridH.length < 2 || gridV.length < 2) return [];
    const ys = positions(gridH.map((rule) => rule.at));
    const xs = positions(gridV.map((rule) => rule.at));
    const top = ys[0] ?? 0;
    const bottom = ys.at(-1) ?? 0;
    const left = xs[0] ?? 0;
    const right = xs.at(-1) ?? 0;
    const rowCount = ys.length - 1;
    const columnCount = xs.length - 1;
    if (rowCount < 1 || columnCount < 1 || rowCount * columnCount < 2) return [];
    // Which units are one cell: no rule between two neighbours joins them.
    const owner = Array.from({ length: rowCount * columnCount }, (_, index) => index);
    const find = (index: number): number => (owner[index] === index ? index : (owner[index] = find(owner[index] ?? index)));
    const join = (a: number, b: number) => {
      owner[find(a)] = find(b);
    };
    for (let row = 0; row < rowCount; row += 1)
      for (let column = 0; column < columnCount; column += 1) {
        const y0 = ys[row] ?? 0;
        const y1 = ys[row + 1] ?? 0;
        const x0 = xs[column] ?? 0;
        const x1 = xs[column + 1] ?? 0;
        if (column + 1 < columnCount && !gridV.some((rule) => covers(rule, x1, y0, y1))) join(row * columnCount + column, row * columnCount + column + 1);
        if (row + 1 < rowCount && !gridH.some((rule) => covers(rule, y1, x0, x1))) join(row * columnCount + column, (row + 1) * columnCount + column);
      }
    const groups = new Map<number, number[]>();
    owner.forEach((_, index) => groups.set(find(index), [...(groups.get(find(index)) ?? []), index]));
    const cells: Cell[] = [];
    for (const units of groups.values()) {
      const rowsOf = units.map((unit) => Math.floor(unit / columnCount));
      const columnsOf = units.map((unit) => unit % columnCount);
      const row = Math.min(...rowsOf);
      const column = Math.min(...columnsOf);
      const rows = Math.max(...rowsOf) - row + 1;
      const columns = Math.max(...columnsOf) - column + 1;
      // A cell that is not a rectangle is not a table cell.
      if (rows * columns !== units.length) return [];
      const box = { left: xs[column] ?? 0, right: xs[column + columns] ?? 0, top: ys[row] ?? 0, bottom: ys[row + rows] ?? 0 };
      cells.push({
        row,
        column,
        rows,
        columns,
        box,
        pieces: texts.filter((piece) => piece.page === page && centreIn(piece, box)),
        images: images.filter((image) => image.page === page && centreIn(image, box)),
      });
    }
    cells.sort((a, b) => a.row - b.row || a.column - b.column);
    // Text that crosses a rule, or sits in the frame but in no cell, means the grid is not read.
    const frame = { left, right, top, bottom };
    const inside = texts.filter((piece) => piece.page === page && centreIn(piece, frame));
    const placed = new Set(cells.flatMap((cell) => cell.pieces));
    if (inside.some((piece) => !placed.has(piece))) return [];
    const crossing = inside.some((piece) => gridV.some((rule) => rule.at > piece.left + 2 && rule.at < piece.left + piece.width - 2 && rule.from < piece.top + piece.height / 2 && rule.to > piece.top + piece.height / 2));
    if (crossing) return [];
    return [{ page, top, bottom, left, right, cells, rowCount, columnCount }];
  });
};

// pdftohtml can join the words of two neighbouring cells into one piece ("збільшення збільшення"
// over a column rule): such a piece is cut at its spaces, each word on its side of the rule.
export const splitAtRules = (texts: TextPiece[], rules: Rule[]): TextPiece[] =>
  texts.flatMap((piece) => {
    const middle = piece.top + piece.height / 2;
    const cuts = rules.filter((rule) => !rule.horizontal && rule.page === piece.page && rule.at > piece.left + 2 && rule.at < piece.left + piece.width - 2 && rule.from < middle && rule.to > middle);
    if (!cuts.length || !piece.text.includes(" ")) return [piece];
    const perChar = piece.width / Math.max(1, piece.text.length);
    const words = Array.from(piece.text.matchAll(/\S+/g), (match) => ({ text: match[0], start: match.index ?? 0 }));
    const sideOf = (word: { text: string; start: number }) => cuts.filter((rule) => rule.at < piece.left + (word.start + word.text.length / 2) * perChar).length;
    const sides = new Map<number, { text: string; start: number }[]>();
    words.forEach((word) => sides.set(sideOf(word), [...(sides.get(sideOf(word)) ?? []), word]));
    if (sides.size < 2) return [piece];
    const run = piece.runs?.[0];
    return [...sides.values()].map((group) => {
      const first = group[0] ?? { text: "", start: 0 };
      const last = group.at(-1) ?? first;
      const text = piece.text.slice(first.start, last.start + last.text.length);
      return { ...piece, text, left: piece.left + first.start * perChar, width: text.length * perChar, runs: [{ text, bold: run?.bold ?? false, italic: run?.italic ?? false }] };
    });
  });

// A cell's text: its lines, each line's pieces, as rich text.
export const cellText = (cell: Cell): string => tidy(richJoinLines(richLines(cell.pieces).map((line) => richJoin(line.pieces))));

// The table as HTML: rows of cells, a cell spanning what it spans. A picture in a cell is shown
// by the task as its own picture; the cell keeps its caption text.
export const tableHtml = (table: Table): string => {
  const rows = Array.from({ length: table.rowCount }, (_, row) =>
    table.cells
      .filter((cell) => cell.row === row)
      .map((cell) => {
        const span = `${cell.columns > 1 ? ` colspan="${cell.columns}"` : ""}${cell.rows > 1 ? ` rowspan="${cell.rows}"` : ""}`;
        return `<td${span}>${cellText(cell)}</td>`;
      })
      .join(""),
  );
  return `<table>${rows.map((row) => `<tr>${row}</tr>`).join("")}</table>`;
};
