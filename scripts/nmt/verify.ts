// Checks a transcription against the PDF: every word printed in a task's area must be in the
// task's JSON (prompt, choices or captions), and nothing may be invented. Run after the import:
// npm run nmt:verify. Words split by a line-end hyphen are compared joined.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { officialTestSchema } from "../../src/data/nmt-official/schema";
import { readLayout } from "./layout";
import { printedWords } from "./parse-tasks";
import { officialSources } from "./sources";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
const words = (text: string) => text.toLowerCase().match(/[a-zа-яіїєґ’']{3,}/gu) ?? [];

let problems = 0;
for (const source of officialSources.filter((item) => item.mode === "text")) {
  const slug = `${source.subject}-${source.year}-${source.variant}`;
  const test = officialTestSchema.parse(JSON.parse(readFileSync(join(ROOT, "src", "data", "nmt-official", `${slug}.json`), "utf8")));
  const pdf = join(ROOT, "scripts", "nmt", ".cache", `${createHash("sha1").update(source.file).digest("hex").slice(0, 12)}.pdf`);
  const printed = printedWords(readLayout(pdf, join(ROOT, "scripts", "nmt", ".cache", `${slug}-verify`), source.pages), source.expected ?? 30);
  // Tasks corrected by hand in fixes/<slug>.json carry words the PDF garbles; they were read
  // against the page when the fix was written.
  const fixesFile = join(ROOT, "scripts", "nmt", "fixes", `${slug}.json`);
  const fixed = new Set(existsSync(fixesFile) ? Object.keys(JSON.parse(readFileSync(fixesFile, "utf8")) as Record<string, unknown>).map(Number) : []);
  for (const task of test.tasks) {
    const ours = [task.prompt, ...task.media.map((media) => media.caption ?? ""), ...[...task.options, ...task.rows].map((item) => `${item.text} ${item.media?.caption ?? ""}`)].join(" ");
    const oursSet = new Set(words(ours));
    const oursJoined = words(ours).join("");
    const pdfWords = printed.get(task.number) ?? [];
    const pdfSet = new Set(pdfWords);
    const missing = [...pdfSet].filter((word) => !oursSet.has(word) && !oursJoined.includes(word));
    // A word broken by a line-end hyphen is two printed parts; a part shorter than three letters
    // ("живо-го") is not counted as a word, so it only has to be short.
    const split = (word: string) =>
      Array.from({ length: word.length - 3 }, (_, index) => index + 3).some(
        (cut) => pdfSet.has(word.slice(0, cut)) && (pdfSet.has(word.slice(cut)) || word.length - cut <= 2),
      );
    const invented = fixed.has(task.number) ? [] : [...oursSet].filter((word) => !pdfSet.has(word) && !pdfWords.join("").includes(word) && !split(word));
    // Words glued together where the PDF set them without spaces: too long, or a capital inside.
    const glued = (ours.match(/[а-яіїєґ’'a-z]{24,}|[а-яіїєґ’][А-ЯІЇЄҐ][а-яіїєґ’]/gu) ?? []).filter((word) => !/^[а-яіїєґ’']{24,26}$/u.test(word) || word.length > 26);
    if (missing.length || invented.length || glued.length) {
      problems += 1;
      console.log(`${slug} #${task.number}: missing [${missing.join(", ")}] invented [${invented.join(", ")}] glued [${glued.join(", ")}]`);
    }
  }
}
console.log(problems ? `${problems} tasks to review` : "every task matches its PDF");
