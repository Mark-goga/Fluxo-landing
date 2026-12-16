import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BLANK_BAND, settleEdge } from "./edges";
import type { PrintedRows } from "./ink";

// A page as rows of pixels, one row a unit (scale 1): `print` lists the printed spans, ends included.
const page = (height: number, print: [number, number][]): PrintedRows => ({
  printed: Array.from({ length: height }, (_, y) => print.some(([from, to]) => y >= from && y <= to)),
  scale: 1,
});

describe("settleEdge: an area's edge never cuts a line of print", () => {
  it("leaves an edge that lies in a blank band", () => {
    const rows = page(200, [
      [40, 60],
      [80, 100],
    ]);
    assert.deepEqual(settleEdge(rows, 70, 6, "top", 0), { at: 70 });
    assert.deepEqual(settleEdge(rows, 70, 8, "bottom", 200), { at: 70 });
  });

  // Math 2026-2, № 15: "log₂x = 2," is set above the number line of the task and runs into it
  // (the brace of the system joins them). The top edge goes over the whole block, and the bottom
  // edge of the task before goes there too.
  it("moves the edge over print that runs into the first line after it", () => {
    const rows = page(300, [
      [100, 120],
      [140, 200],
    ]);
    const top = settleEdge(rows, 150, 6, "top", 0);
    assert.ok("at" in top && top.at < 140 && top.at > 120, JSON.stringify(top));
    const bottomOfPrevious = settleEdge(rows, 148, 8, "bottom", 300);
    assert.ok("at" in bottomOfPrevious && "at" in top && Math.abs(bottomOfPrevious.at - top.at) <= BLANK_BAND, JSON.stringify(bottomOfPrevious));
  });

  // Geography 2026-1, № 13: option «Г» sits so close over the report's table that the bottom edge
  // fell through it. The block ends before the table: the edge goes under it.
  it("moves the edge under print that ends before what follows", () => {
    const rows = page(300, [
      [100, 112],
      [118, 130],
    ]);
    const bottom = settleEdge(rows, 108, 8, "bottom", 117);
    assert.ok("at" in bottom && bottom.at > 112 && bottom.at <= 117, JSON.stringify(bottom));
  });

  it("refuses to grow an area into the one next to it", () => {
    const rows = page(300, [[100, 130]]);
    const top = settleEdge(rows, 110, 6, "top", 105);
    assert.ok("problem" in top, JSON.stringify(top));
  });

  it("reports an edge in print with no blank band within reach", () => {
    const rows = page(400, [[0, 399]]);
    assert.ok("problem" in settleEdge(rows, 200, 6, "top", 0));
  });
});
