// What a page prints besides its text and its pictures: a drawn figure, a graph, a fraction bar,
// the shapes that mark sentences, and the rules (table borders, underlines). The text layer does
// not hold any of it. The page is rendered at 200 DPI, every text piece and every picture is
// blanked out, the long straight lines are taken out as rules, and the dark pixels left in the
// task's area are counted: a task with such ink is kept as printed.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import type { ImagePiece, PageSize, TextPiece } from "./layout";
import type { Region } from "./scan-tasks";

const DPI = 200;
const DARK = 140;
// A box is blanked a little wider than pdftohtml measures it: accents and descenders reach out.
const PAD = 2;
// A stroke smaller than this many pixels at 200 DPI is a speck (see inkOutside).
const SPECK = 12;

export type Box = { page: number; left: number; top: number; right: number; bottom: number };

type Raster = { data: Buffer; width: number; height: number; scale: number };

const rasters = new Map<string, Promise<Raster>>();

const rasterOf = (pdf: string, workDir: string, page: number, size: PageSize): Promise<Raster> => {
  const file = join(workDir, `render-${page}.png`);
  const cached = rasters.get(file);
  if (cached) return cached;
  if (!existsSync(file)) execFileSync("pdftoppm", ["-r", String(DPI), "-f", String(page), "-l", String(page), "-singlefile", "-png", pdf, file.replace(/\.png$/, "")]);
  const raster = sharp(file)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })
    .then(({ data, info }) => ({ data, width: info.width, height: info.height, scale: info.width / size.width }));
  rasters.set(file, raster);
  return raster;
};

// Italic type leans out of its box to the right (an apostrophe after "з" in a quote): the box
// takes a fifth of its height more on that side.
// Some fonts' tall letters (й, ї, б) reach a little above the box pdftohtml gives: a text box
// takes a sixth of its height more on top, and a twelfth below for the tails (у, р, a comma).
export const boxOf = (piece: TextPiece | ImagePiece): Box => {
  const text = piece.kind === "text";
  const lean = text && (piece.runs ?? []).some((run) => run.italic) ? piece.height * 0.2 : 0;
  const rise = text ? piece.height * 0.16 : 0;
  return { page: piece.page, left: piece.left, top: piece.top - rise, right: piece.left + piece.width + lean, bottom: piece.top + piece.height + rise / 2 };
};

// A straight line at least this long (at 200 DPI, about 6 mm) is a rule: a table's border, a box
// around a text, a line to write on. A drawing's strokes are shorter or not straight.
const RULE = 48;
// How thick (in pixels) a drawn line is at most.
const SIDE_THICKNESS = 4;
// The tallest (layout units) a brace or a bracket beside formulas is: about three lines.
const MARK_HEIGHT = 80;

// A rule drawn on the page, in pdftohtml's units.
export type Rule = { page: number; horizontal: boolean; at: number; from: number; to: number };
// Lines closer than this (layout units) are the edges of one thick stroke.
const STROKE = 4;
export type Ink = { ink: number; rules: Rule[] };

// Dark pixels in the regions that no box covers, apart from the rules; and the rules.
// `debug` writes the dark pixels that count to a PNG per region, for a look at what they are.
// Rules are found on the page as printed, text and all (a border passes close under a cell's
// words); only pictures are left out, a photo has long dark runs of its own.
export const inkOutside = async (pdf: string, workDir: string, sizes: Map<number, PageSize>, regions: Region[], boxes: Box[], pictures: Box[], debug?: string): Promise<Ink> => {
  let ink = 0;
  const rules: Rule[] = [];
  for (const region of regions) {
    const size = sizes.get(region.page);
    if (!size) continue;
    const raster = await rasterOf(pdf, workDir, region.page, size);
    const scaled = boxes
      .filter((box) => box.page === region.page && box.bottom > region.top && box.top < region.bottom)
      .map((box) => ({
        left: Math.floor((box.left - PAD) * raster.scale),
        top: Math.floor((box.top - PAD) * raster.scale),
        right: Math.ceil((box.right + PAD) * raster.scale),
        bottom: Math.ceil((box.bottom + PAD) * raster.scale),
      }));
    const from = Math.max(0, Math.floor(region.top * raster.scale));
    const to = Math.min(raster.height, Math.ceil(region.bottom * raster.scale));
    const width = raster.width;
    const height = Math.max(1, to - from);
    const scaledPictures = pictures
      .filter((box) => box.page === region.page && box.bottom > region.top && box.top < region.bottom)
      .map((box) => ({ left: Math.floor((box.left - PAD) * raster.scale), top: Math.floor((box.top - PAD) * raster.scale), right: Math.ceil((box.right + PAD) * raster.scale), bottom: Math.ceil((box.bottom + PAD) * raster.scale) }));
    // `printed`: every dark pixel outside the pictures; `dark`: those no text covers either.
    const printed = new Uint8Array(width * height);
    const dark = new Uint8Array(width * height);
    for (let y = from; y < to; y += 1) {
      const row = scaled.filter((box) => y >= box.top && y < box.bottom);
      const pictureRow = scaledPictures.filter((box) => y >= box.top && y < box.bottom);
      for (let x = 0; x < width; x += 1) {
        if ((raster.data[y * width + x] ?? 255) > DARK) continue;
        if (pictureRow.some((box) => x >= box.left && x < box.right)) continue;
        printed[(y - from) * width + x] = 1;
        if (row.some((box) => x >= box.left && x < box.right)) continue;
        dark[(y - from) * width + x] = 1;
      }
    }
    const rule = new Uint8Array(width * height);
    // Runs along a row, then along a column.
    for (let y = 0; y < height; y += 1) {
      let start = -1;
      for (let x = 0; x <= width; x += 1) {
        const on = x < width && printed[y * width + x] === 1;
        if (on && start < 0) start = x;
        if (!on && start >= 0) {
          if (x - start >= RULE) {
            rule.fill(1, y * width + start, y * width + x);
            rules.push({ page: region.page, horizontal: true, at: (y + from) / raster.scale, from: start / raster.scale, to: x / raster.scale });
          }
          start = -1;
        }
      }
    }
    for (let x = 0; x < width; x += 1) {
      let start = -1;
      for (let y = 0; y <= height; y += 1) {
        const on = y < height && printed[y * width + x] === 1;
        if (on && start < 0) start = y;
        if (!on && start >= 0) {
          if (y - start >= RULE) {
            for (let k = start; k < y; k += 1) rule[k * width + x] = 1;
            rules.push({ page: region.page, horizontal: false, at: x / raster.scale, from: (start + from) / raster.scale, to: (y + from) / raster.scale });
          }
          start = -1;
        }
      }
    }
    // A rule is a few pixels thick: the pixels right beside it belong to it too.
    const near = (index: number) => rule[index] === 1 || rule[index - 1] === 1 || rule[index + 1] === 1 || rule[index - width] === 1 || rule[index + width] === 1;
    const residue = debug ? Buffer.alloc(width * height, 255) : undefined;
    // A straight stroke that runs from one rule to another is another side of the same drawing,
    // too short to be a rule itself: the top and bottom of the small boxes a booklet gives for the
    // answer (geography's "three" tasks), not a mark on the task. A bond of a structural formula
    // starts at one line, not between two.
    const sideOfRule = (stroke: number[]) => {
      const xs = stroke.map((at) => at % width);
      const ys = stroke.map((at) => Math.floor(at / width));
      const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const flat = maxY - minY <= SIDE_THICKNESS && maxX - minX >= 2 * SIDE_THICKNESS;
      const upright = maxX - minX <= SIDE_THICKNESS && maxY - minY >= 2 * SIDE_THICKNESS;
      if (!flat && !upright) return false;
      const touches = (at: number) => [-3, -2, -1, 1, 2, 3].some((step) => rule[at + step] === 1 || rule[at + step * width] === 1);
      const ends = flat
        ? [stroke.filter((at) => at % width === minX), stroke.filter((at) => at % width === maxX)]
        : [stroke.filter((at) => Math.floor(at / width) === minY), stroke.filter((at) => Math.floor(at / width) === maxY)];
      return ends.every((end) => end.some(touches));
    };
    // Ink comes in strokes: a stroke of a few pixels is the edge of a glyph its box cuts (a comma,
    // a tall letter's tip), not a mark; a stress mark or an arrow is bigger.
    const left = new Uint8Array(width * height);
    for (let index = 0; index < dark.length; index += 1) if (dark[index] === 1 && !near(index)) left[index] = 1;
    for (let index = 0; index < left.length; index += 1) {
      if (left[index] !== 1) continue;
      const stroke: number[] = [];
      const stack = [index];
      left[index] = 2;
      while (stack.length) {
        const at = stack.pop() ?? 0;
        stroke.push(at);
        const x = at % width;
        [at - 1, at + 1, at - width, at + width, at - width - 1, at - width + 1, at + width - 1, at + width + 1].forEach((next) => {
          if (next < 0 || next >= left.length || left[next] !== 1 || Math.abs((next % width) - x) > 1) return;
          left[next] = 2;
          stack.push(next);
        });
      }
      if (stroke.length < SPECK || sideOfRule(stroke)) continue;
      ink += stroke.length;
      if (residue) stroke.forEach((at) => (residue[at] = 0));
    }
    if (debug && residue && to > from)
      await sharp(residue, { raw: { width, height, channels: 1 } })
        .png()
        .toFile(`${debug}-${region.page}-${Math.round(region.top)}.png`);
  }
  return { ink, rules: mergeRules(rules) };
};

// Every row of pixels of a page as printed, whether it holds print: two dark pixels or more,
// anywhere across the page but inside `pictures`. A picture set beside the text (a booklet's
// figure next to the task before) would join lines that are apart; it goes whole to the area that
// holds its middle instead. `scale` turns the layout's units into rows.
export type PrintedRows = { printed: boolean[]; scale: number };

export const printedRows = async (pdf: string, workDir: string, page: number, size: PageSize, pictures: Box[] = []): Promise<PrintedRows> => {
  const raster = await rasterOf(pdf, workDir, page, size);
  const masks = pictures
    .filter((box) => box.page === page)
    .map((box) => ({ left: Math.floor((box.left - PAD) * raster.scale), right: Math.ceil((box.right + PAD) * raster.scale), top: Math.floor((box.top - PAD) * raster.scale), bottom: Math.ceil((box.bottom + PAD) * raster.scale) }));
  const printed = Array.from({ length: raster.height }, (_, y) => {
    const row = raster.data.subarray(y * raster.width, (y + 1) * raster.width);
    const masked = masks.filter((mask) => y >= mask.top && y < mask.bottom);
    if (!masked.length) return row.filter((value) => value <= DARK).length >= 2;
    return row.filter((value, x) => value <= DARK && !masked.some((mask) => x >= mask.left && x < mask.right)).length >= 2;
  });
  return { printed, scale: raster.scale };
};

// The rows of pixels of one thick line become one rule.
const mergeRules = (rules: Rule[]): Rule[] =>
  [...rules]
    .sort((a, b) => Number(a.horizontal) - Number(b.horizontal) || a.page - b.page || a.at - b.at || a.from - b.from)
    .reduce<Rule[]>((merged, rule) => {
      const last = merged.at(-1);
      if (last && last.page === rule.page && last.horizontal === rule.horizontal && rule.at - last.at <= 2 && rule.from < last.to && rule.to > last.from) {
        last.from = Math.min(last.from, rule.from);
        last.to = Math.max(last.to, rule.to);
        return merged;
      }
      return [...merged, { ...rule }];
    }, []);

// A straight stroke inside a character's own box is part of the character (a drawn shape's side,
// a long dash), not a rule.
export const withoutGlyphRules = (rules: Rule[], texts: TextPiece[]): Rule[] =>
  rules.filter(
    (rule) =>
      !texts.some((piece) =>
        piece.page === rule.page && rule.horizontal
          ? rule.from >= piece.left - 3 && rule.to <= piece.left + piece.width + 3 && rule.at >= piece.top - 3 && rule.at <= piece.top + piece.height + 3
          : piece.page === rule.page && rule.at >= piece.left - 3 && rule.at <= piece.left + piece.width + 3 && rule.from >= piece.top - 3 && rule.to <= piece.top + piece.height + 3,
      ),
  );

// What the rules of an area are: lines under words (an underline carries meaning: "the underlined
// word"), and a grid of lines (a table: its cells carry the layout).
export const rulesOf = (all: Rule[], texts: TextPiece[], images: readonly ImagePiece[] = []): { underlines: Rule[]; table: boolean; marks: Rule[] } => {
  const rules = withoutGlyphRules(all, texts);
  const horizontal = rules.filter((rule) => rule.horizontal);
  const vertical = rules.filter((rule) => !rule.horizontal);
  const meets = (line: Rule, column: Rule) => column.page === line.page && column.at >= line.from - 3 && column.at <= line.to + 3 && line.at >= column.from - 3 && line.at <= column.to + 3;
  const underlines = horizontal.filter(
    (rule) =>
      !vertical.some((column) => meets(rule, column)) &&
      texts.some((piece) => piece.page === rule.page && rule.at - (piece.top + piece.height) >= -3 && rule.at - (piece.top + piece.height) <= 5 && Math.min(rule.to, piece.left + piece.width) - Math.max(rule.from, piece.left) > 5),
  );
  // The rules that touch each other, one drawing each: two frames apart on a page (a shaded
  // question, the box after "Відповідь:") are two drawings, not the rows of one table.
  const touch = (a: Rule, b: Rule) => a.horizontal !== b.horizontal && (a.horizontal ? meets(a, b) : meets(b, a));
  const drawings = rules.reduce<Rule[][]>((groups, rule) => {
    const joined = groups.filter((group) => group.some((other) => touch(rule, other)));
    return [...groups.filter((group) => !joined.includes(group)), [rule, ...joined.flat()]];
  }, []);
  // A frame round a block of text (a booklet's instruction) is two lines and two sides: one cell,
  // no layout to keep. A table has a second row or a second column, and words in it: a grid of
  // empty cells is the booklet's box to write the answer in.
  // A thick stroke is found as two or three lines a few pixels apart: one rule of the drawing.
  const positions = (lines: Rule[]) =>
    lines
      .map((line) => line.at)
      .sort((a, b) => a - b)
      .filter((at, index, all) => index === 0 || at - (all[index - 1] as number) > STROKE);
  const isTable = (drawing: Rule[]) => {
    const across = drawing.filter((rule) => rule.horizontal);
    const down = drawing.filter((rule) => !rule.horizontal);
    const crossing = across.filter((rule) => down.filter((column) => meets(rule, column)).length >= 2);
    const columns = down.filter((column) => crossing.filter((line) => meets(line, column)).length >= 2);
    const [rows, cells] = [positions(crossing).length, positions(columns).length];
    if (!(rows >= 2 && cells >= 2 && (rows >= 3 || cells >= 3))) return false;
    const page = columns[0]?.page;
    const [left, right] = [Math.min(...columns.map((column) => column.at)), Math.max(...columns.map((column) => column.at))];
    const [top, bottom] = [Math.min(...crossing.map((line) => line.at)), Math.max(...crossing.map((line) => line.at))];
    // Most of a word inside: "Відповідь: ______ ." set as one piece runs through the box after it.
    const inside = (piece: TextPiece | ImagePiece) =>
      piece.page === page &&
      Math.min(right, piece.left + piece.width) - Math.max(left, piece.left) > piece.width / 2 &&
      piece.top + piece.height / 2 > top &&
      piece.top + piece.height / 2 < bottom &&
      (piece.kind === "image" || /[\p{L}\p{N}]/u.test(piece.text));
    return [...texts, ...images].some(inside);
  };
  // An upright line that meets no other, a few lines of text tall and with no twin beside it:
  // the brace of a system of equations, a bracket. The text layer has the formulas beside it, not
  // the line. Two such lines of one height side by side are the sides of a box drawn for the
  // answer (its top and bottom too short to be rules) or the bars of a modulus.
  const twin = (column: Rule) =>
    vertical.some((other) => other !== column && other.page === column.page && Math.abs(other.at - column.at) > STROKE && Math.abs(other.at - column.at) <= 3 * MARK_HEIGHT && Math.abs(other.from - column.from) <= 3 && Math.abs(other.to - column.to) <= 3);
  // Lines the text layer runs over count here: the box after "Відповідь: . " lies inside that piece.
  const anyLine = all.filter((rule) => rule.horizontal);
  const marks = vertical.filter((column) => column.to - column.from <= MARK_HEIGHT && !anyLine.some((line) => meets(line, column)) && !twin(column));
  return { underlines, table: drawings.some(isTable), marks };
};

// The shapes a booklet marks sentences with (Ukrainian, tasks on the order of sentences): drawn,
// not set as text. Each becomes the character of its shape, set where it is printed.
const SHAPE_CHARACTER = { triangle: "△", circle: "○", square: "□", diamond: "◇", trapezium: "⏢" } as const;
type ShapeName = keyof typeof SHAPE_CHARACTER;

// An outline shape by where its strokes pass: at the corners of its box, at the middles of its
// sides, and on its diagonal (a circle's stroke passes there, a diamond's does not).
const shapeOf = (at: (x: number, y: number) => boolean): ShapeName | undefined => {
  const corners = [at(0.06, 0.06), at(0.94, 0.06), at(0.06, 0.94), at(0.94, 0.94)];
  const middles = [at(0.5, 0.04), at(0.5, 0.96), at(0.04, 0.5), at(0.96, 0.5)];
  const diagonal = [at(0.85, 0.85), at(0.15, 0.15), at(0.85, 0.15), at(0.15, 0.85)].filter(Boolean).length;
  const [topLeft, topRight, bottomLeft, bottomRight] = corners;
  const [top, bottom, left, right] = middles;
  const centre = at(0.5, 0.5);
  if (centre) return undefined;
  if (corners.every(Boolean) && middles.every(Boolean)) return "square";
  if (topLeft && topRight && !bottomLeft && !bottomRight && bottom && top) return "trapezium";
  if (!topLeft && !topRight && bottomLeft && bottomRight && top && bottom) return "triangle";
  if (corners.some(Boolean) || !middles.every(Boolean)) return undefined;
  if (diagonal >= 3) return "circle";
  if (diagonal === 0) return "diamond";
  return undefined;
};

// Where a mark found at `piece` goes in the reading order: just before the text that follows it
// on its line.
const orderAt = (piece: { page: number; left: number; top: number; height: number }, texts: TextPiece[]) => {
  const line = texts.filter((text) => text.page === piece.page && Math.min(text.top + text.height, piece.top + piece.height) - Math.max(text.top, piece.top) > piece.height * 0.3);
  const after = line.filter((text) => text.left >= piece.left).sort((a, b) => a.left - b.left)[0];
  const before = line.filter((text) => text.left < piece.left).sort((a, b) => b.left - a.left)[0];
  return (after?.order !== undefined ? after.order - 0.5 : (before?.order ?? 0) + 0.5) + piece.left * 1e-6;
};

// Some booklets set the shapes as small pictures (stencils whose file is a black square) instead
// of drawing them: the page as printed is read for the shape inside each picture about the size
// of a capital.
export const shapesOfImages = async (pdf: string, workDir: string, sizes: Map<number, PageSize>, images: ImagePiece[], texts: TextPiece[]): Promise<TextPiece[]> => {
  const small = images.filter((image) => image.width >= 10 && image.height >= 10 && image.width <= 32 && image.height <= 32 && image.width / image.height < 1.5 && image.height / image.width < 1.5);
  const found = await Promise.all(
    small.map(async (image) => {
      const size = sizes.get(image.page);
      if (!size) return undefined;
      const raster = await rasterOf(pdf, workDir, image.page, size);
      const x0 = Math.floor((image.left - 1) * raster.scale);
      const y0 = Math.floor((image.top - 1) * raster.scale);
      const x1 = Math.ceil((image.left + image.width + 1) * raster.scale);
      const y1 = Math.ceil((image.top + image.height + 1) * raster.scale);
      const dark = (x: number, y: number) => x >= x0 && y >= y0 && x < x1 && y < y1 && x < raster.width && y < raster.height && (raster.data[y * raster.width + x] ?? 255) <= DARK;
      const xs: number[] = [];
      const ys: number[] = [];
      for (let y = y0; y < y1; y += 1) for (let x = x0; x < x1; x += 1) if (dark(x, y)) (xs.push(x), ys.push(y));
      if (!xs.length) return undefined;
      const left = Math.min(...xs);
      const top = Math.min(...ys);
      const w = Math.max(...xs) - left + 1;
      const h = Math.max(...ys) - top + 1;
      if (w < 14 || h < 14) return undefined;
      const near = (fx: number, fy: number) => {
        const cx = Math.round(left + fx * (w - 1));
        const cy = Math.round(top + fy * (h - 1));
        for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) if (dark(cx + dx, cy + dy)) return true;
        return false;
      };
      const shape = shapeOf(near);
      if (!shape) return undefined;
      const text = SHAPE_CHARACTER[shape];
      // The shape as printed: its stroke reaches a little past the picture's box.
      const piece = { kind: "text" as const, page: image.page, left: (left - 1) / raster.scale, top: (top - 1) / raster.scale, width: w / raster.scale + 2, height: h / raster.scale + 2 };
      return { ...piece, text, runs: [{ text, bold: false, italic: false }], order: orderAt(piece, texts) };
    }),
  );
  return found.filter((piece): piece is NonNullable<typeof piece> => Boolean(piece));
};

export const shapesIn = async (pdf: string, workDir: string, sizes: Map<number, PageSize>, regions: Region[], boxes: Box[], texts: TextPiece[]): Promise<TextPiece[]> => {
  const found: TextPiece[] = [];
  for (const region of regions) {
    const size = sizes.get(region.page);
    if (!size) continue;
    const raster = await rasterOf(pdf, workDir, region.page, size);
    const width = raster.width;
    const from = Math.max(0, Math.floor(region.top * raster.scale));
    const to = Math.min(raster.height, Math.ceil(region.bottom * raster.scale));
    const covered = boxes
      .filter((box) => box.page === region.page && box.bottom > region.top && box.top < region.bottom)
      .map((box) => ({ left: (box.left - PAD) * raster.scale, top: (box.top - PAD) * raster.scale, right: (box.right + PAD) * raster.scale, bottom: (box.bottom + PAD) * raster.scale }));
    const dark = (x: number, y: number) => x >= 0 && x < width && y >= from && y < to && (raster.data[y * width + x] ?? 255) <= DARK;
    const free = (x: number, y: number) => !covered.some((box) => x >= box.left && x < box.right && y >= box.top && y < box.bottom);
    const seen = new Uint8Array(width * (to - from));
    for (let y = from; y < to; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (seen[(y - from) * width + x] || !dark(x, y) || !free(x, y)) continue;
        // The stroke the pixel belongs to, as far as it goes.
        const stack = [[x, y]];
        let left = x;
        let right = x;
        let top = y;
        let bottom = y;
        let count = 0;
        seen[(y - from) * width + x] = 1;
        while (stack.length && count < 20_000) {
          const [cx = 0, cy = 0] = stack.pop() ?? [];
          count += 1;
          left = Math.min(left, cx);
          right = Math.max(right, cx);
          top = Math.min(top, cy);
          bottom = Math.max(bottom, cy);
          [
            [cx + 1, cy],
            [cx - 1, cy],
            [cx, cy + 1],
            [cx, cy - 1],
          ].forEach(([nx = 0, ny = 0]) => {
            if (!dark(nx, ny) || seen[(ny - from) * width + nx]) return;
            seen[(ny - from) * width + nx] = 1;
            stack.push([nx, ny]);
          });
        }
        const w = right - left + 1;
        const h = bottom - top + 1;
        // A mark about the height of a capital, a little more: 4–9 mm at 200 DPI.
        if (w < 22 || h < 22 || w > 75 || h > 75 || w / h > 1.4 || h / w > 1.4) continue;
        const near = (fx: number, fy: number) => {
          const cx = Math.round(left + fx * (w - 1));
          const cy = Math.round(top + fy * (h - 1));
          for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) if (dark(cx + dx, cy + dy)) return true;
          return false;
        };
        const shape = shapeOf(near);
        if (!shape) continue;
        const piece = { kind: "text" as const, page: region.page, left: left / raster.scale, top: top / raster.scale, width: w / raster.scale, height: h / raster.scale };
        const order = orderAt(piece, texts);
        const text = SHAPE_CHARACTER[shape];
        found.push({ ...piece, text, runs: [{ text, bold: false, italic: false }], order });
      }
    }
  }
  return found;
};
