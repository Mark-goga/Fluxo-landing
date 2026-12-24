import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The backend names some article pictures `/assets/blog/<name>.png`. Where a `.webp` lies next to
// the PNG, the built pages show that one instead.
const BLOG_PNG = /assets\/blog\/([\w-]+)\.png/g;

export const withWebpSiblings = (html, hasWebp) => html.replace(BLOG_PNG, (path, name) => (hasWebp(name) ? `assets/blog/${name}.webp` : path));

export const useWebpSiblings = (outDir) => {
  const hasWebp = (name) => existsSync(join(outDir, "assets", "blog", `${name}.webp`));
  readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".html"))
    .map((entry) => join(entry.parentPath, entry.name))
    .forEach((file) => {
      const html = readFileSync(file, "utf8");
      const next = withWebpSiblings(html, hasWebp);
      if (next !== html) writeFileSync(file, next);
    });
};
