// Writes src/data/nmt-official/reader-gaps.json: every task and shared text shown as printed
// because the reader could not place its text (as-printed.ts). Run after an import that changed
// the list, and review the diff: a new entry is a task the import made worse.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readerGaps } from "../../src/data/nmt-official/as-printed";
import { isTestFile } from "../../src/data/nmt-official/files";
import { officialTestSchema } from "../../src/data/nmt-official/schema";

const DATA = join(dirname(new URL(import.meta.url).pathname), "..", "..", "src", "data", "nmt-official");
const tests = readdirSync(DATA)
  .filter(isTestFile)
  .map((name) => officialTestSchema.parse(JSON.parse(readFileSync(join(DATA, name), "utf8"))));
const gaps = readerGaps(tests);
writeFileSync(join(DATA, "reader-gaps.json"), `${JSON.stringify(gaps, null, 2)}\n`);
console.log(`${Object.keys(gaps).length} tasks and texts shown as printed for a reason of the reader`);
