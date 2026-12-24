import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// Googlebot reads the first 2 MB of a page's HTML, uncompressed, and drops the rest:
// https://developers.google.com/search/docs/crawling-indexing/googlebot
export const MAX_HTML_BYTES = 2 * 1024 * 1024;

export const oversizedPages = (outDir, limit = MAX_HTML_BYTES) =>
  readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => join(entry.parentPath, entry.name))
    .map((file) => ({ page: relative(outDir, file), bytes: statSync(file).size }))
    .filter(({ bytes }) => bytes > limit);

export const verifyHtmlSize = (outDir) => {
  const pages = oversizedPages(outDir);
  if (pages.length > 0) {
    const list = pages.map(({ page, bytes }) => `${page} (${(bytes / 1024 / 1024).toFixed(1)} MB)`).join(", ");
    throw new Error(`Google reads only the first 2 MB of a page. Move embedded data into a file the page loads: ${list}`);
  }
};
