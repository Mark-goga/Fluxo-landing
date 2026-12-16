// Where an area of a page ends is first found from the text layer: a task runs from its number to
// the report's table under it or to the next task's number. Print does not keep to those lines: a
// line of a formula is set above the task's number (math 2026-2, № 15), an option sits closer to
// the table than the margin the scanner leaves (geography 2026-1, № 13). An edge in the middle of
// a line of print cut that line in two, on the page cut out and in the text read from the area.
// So every edge that falls in print is moved out of it, to the blank band above or below the
// block of print it cuts. Whose the block is decides the way: the area after the edge starts its
// first line a few units below the edge (scan-tasks.ts), and a block that runs into that line is
// part of it (a numerator over a task's number), a block that ends before it belongs to the area
// before the edge (an option over a report's table). An edge never moves into a report's table or
// into an area it does not border, nor farther than about two lines; one that has to is a problem
// that stops the import.
import { printedRows, type Box, type PrintedRows } from "./ink";
import type { PageSize } from "./layout";
import type { Region } from "./scan-tasks";

// Rows of pixels at 200 DPI: a band this tall with no print is the gap between two lines (half
// a millimetre; lines of a task are three times as far apart).
export const BLANK_BAND = 4;
// How far an edge may move, in the layout's units: about two lines of text.
export const EDGE_REACH = 44;
// The scanner puts an area's top this far above its first line, its bottom this far above what
// comes next (scan-tasks.ts, regionsBetween): what follows an edge starts this far below it.
const AFTER_TOP = 6;
const AFTER_BOTTOM = 8;
// Two areas closer than this share their edge: one task ends where the next begins.
const SHARED = 12;

export type Owner = { name: string; regions: Region[] };

type Move = { at: number } | { problem: string };

const blankRun = (rows: PrintedRows, from: number, step: 1 | -1): number => {
  // Beyond the page (a picture's box can reach past it) there is no print.
  const blank = (y: number) => y < 0 || y >= rows.printed.length || !rows.printed[y];
  const count = (y: number, length: number): number => (length < BLANK_BAND && blank(y) ? count(y + step, length + 1) : length);
  return count(from, 0);
};

// The edge at `edge` with what follows it starting `after` units below (Infinity: nothing follows
// on the page). A clean edge lies in a blank band; one in print moves above or below the block it
// cuts, never past `limit` on the side it grows.
export const settleEdge = (rows: PrintedRows, edge: number, after: number, side: "top" | "bottom", limit: number): Move => {
  const { printed, scale } = rows;
  const row = Math.round(edge * scale);
  if (blankRun(rows, row - 1, -1) + blankRun(rows, row, 1) >= BLANK_BAND) return { at: edge };
  const offsets = (units: number) => Array.from({ length: Math.round(units * scale) }, (_, index) => index + 1);
  // The block ends before the first line of what follows (a blank band comes first): it is the
  // area's before the edge, and the edge goes under it. Otherwise it runs into that line and the
  // edge goes over it.
  const below = offsets(Math.min(after + 2, EDGE_REACH)).map((offset) => row + offset).find((y) => y < printed.length && blankRun(rows, y, 1) >= BLANK_BAND);
  const above = below === undefined ? offsets(EDGE_REACH).map((offset) => row - offset).find((y) => y >= 0 && blankRun(rows, y, -1) >= BLANK_BAND) : undefined;
  const target = below ?? above;
  if (target === undefined) return { problem: `its ${side} edge at ${Math.round(edge)} is in print with no blank band within reach` };
  const at = target / scale;
  const grows = side === "top" ? at < edge : at > edge;
  if (grows && (side === "top" ? at < limit : at > limit)) return { problem: `its ${side} edge at ${Math.round(edge)} is in print and the print reaches into the area next to it` };
  return { at };
};

const overlaps = (a: Region, b: Region) => a.page === b.page && a.top < b.bottom && b.top < a.bottom;

// Settles the edges of every owner's regions against the print of their pages. `fences` belong to
// no owner but stay out of all of them (the report's tables of answers). An edge left in print is
// a problem of its owner only where the owner is cut out of the page as a picture: read as text,
// each piece goes to the area that holds its middle, and a picture is saved from its own file.
export const settleRegions = async (
  pdf: string,
  workDir: string,
  sizes: Map<number, PageSize>,
  owners: Owner[],
  fences: Region[] = [],
  pictures: Box[] = [],
): Promise<{ owners: Owner[]; problems: Map<string, string[]> }> => {
  const pages = [...new Set(owners.flatMap((owner) => owner.regions.map((region) => region.page)))];
  const rowsByPage = new Map(
    await Promise.all(
      pages.flatMap((page) => {
        const size = sizes.get(page);
        return size ? [printedRows(pdf, workDir, page, size, pictures).then((rows) => [page, rows] as const)] : [];
      }),
    ),
  );
  const problems = new Map<string, string[]>();
  const report = (name: string, problem: string) => problems.set(name, [...(problems.get(name) ?? []), problem]);
  const all = owners.flatMap((owner) => owner.regions.map((region) => ({ owner, region })));
  const settled = owners.map((owner) => ({
    name: owner.name,
    regions: owner.regions.map((region) => {
      const rows = rowsByPage.get(region.page);
      if (!rows) return region;
      // A neighbour that shares an edge settles that edge by the same rule, so it is no limit.
      const others = all.filter((other) => other.owner !== owner && other.region.page === region.page && !overlaps(other.region, region)).map((other) => other.region);
      const ceiling = Math.max(0, ...[...others.filter((other) => region.top - other.bottom > SHARED), ...fences.filter((fence) => fence.page === region.page)].filter((other) => other.bottom <= region.top).map((other) => other.bottom));
      const floor = Math.min(
        rows.printed.length / rows.scale,
        ...[...others.filter((other) => other.top - region.bottom > SHARED), ...fences.filter((fence) => fence.page === region.page)].filter((other) => other.top >= region.bottom).map((other) => other.top),
      );
      // What follows a bottom edge: the next area or table on the page; nothing (the page's last
      // print, a drawn border under the last picture) means the block above is the area's own.
      const next = Math.min(...[...others, ...fences.filter((fence) => fence.page === region.page)].filter((other) => other.top >= region.bottom - SHARED).map((other) => other.top));
      const after = Number.isFinite(next) ? Math.max(AFTER_BOTTOM, next - region.bottom) : Number.POSITIVE_INFINITY;
      const top = settleEdge(rows, region.top, AFTER_TOP, "top", ceiling);
      const bottom = settleEdge(rows, region.bottom, after, "bottom", floor);
      [top, bottom].forEach((move) => {
        if ("problem" in move) report(owner.name, `page ${region.page}: ${move.problem}`);
      });
      return { page: region.page, top: "at" in top ? top.at : region.top, bottom: "at" in bottom ? bottom.at : region.bottom };
    }),
  }));
  // Settled areas still keep apart: two that now overlap hold the same print twice.
  const placed = settled.flatMap((owner) => owner.regions.map((region) => ({ name: owner.name, region })));
  placed.forEach((one, index) =>
    placed.slice(index + 1).forEach((two) => {
      if (one.name !== two.name && two.region.page === one.region.page && Math.min(one.region.bottom, two.region.bottom) - Math.max(one.region.top, two.region.top) > 1)
        [one.name, two.name].forEach((name) => report(name, `page ${one.region.page}: ${one.name} and ${two.name} overlap after their edges were settled`));
    }),
  );
  return { owners: settled, problems };
};
