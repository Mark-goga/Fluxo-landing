import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { MAX_HTML_BYTES, oversizedPages, verifyHtmlSize } from "./verify-html-size.mjs";

const siteWith = (bytes) => {
  const dir = mkdtempSync(join(tmpdir(), "html-size-"));
  mkdirSync(join(dir, "tests"));
  writeFileSync(join(dir, "index.html"), "<h1>Home</h1>");
  writeFileSync(join(dir, "tests", "index.html"), "a".repeat(bytes));
  writeFileSync(join(dir, "tests", "data.json"), "a".repeat(MAX_HTML_BYTES + 1));
  return dir;
};

test("a page of exactly the limit passes, whatever its data files weigh", () => {
  assert.deepEqual(oversizedPages(siteWith(MAX_HTML_BYTES)), []);
});

test("one byte over the limit fails the build and names the page", () => {
  assert.throws(() => verifyHtmlSize(siteWith(MAX_HTML_BYTES + 1)), /tests\/index\.html \(2\.0 MB\)/);
});
