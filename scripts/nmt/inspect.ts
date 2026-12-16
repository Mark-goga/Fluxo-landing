// Shows how the parser reads one official test, without writing anything: for fixing a new PDF
// layout before `npm run nmt:import`. Run: npm run nmt:inspect -- history-2026-demo [task]
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { readLayout } from "./layout";
import { parseTasks } from "./parse-tasks";
import { officialSources } from "./sources";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
const [slug, only] = process.argv.slice(2);
const source = officialSources.find((item) => item.mode === "text" && `${item.subject}-${item.year}-${item.variant}` === slug);
if (!source) throw new Error(`unknown test ${slug}`);
const cache = join(ROOT, "scripts", "nmt", ".cache");
mkdirSync(cache, { recursive: true });
const pdf = join(cache, `${createHash("sha1").update(source.file).digest("hex").slice(0, 12)}.pdf`);
if (!existsSync(pdf)) writeFileSync(pdf, Buffer.from(await (await fetch(source.file)).arrayBuffer()));
const { tasks, warnings } = parseTasks(readLayout(pdf, join(cache, `${slug}-inspect`), source.pages), source.expected ?? 30);
warnings.forEach((warning) => console.log(`! ${warning}`));
for (const task of tasks.filter((item) => !only || item.number === Number(only))) {
  console.log(`\n#${task.number} ${task.kind} key=${task.keyText} -> ${JSON.stringify(task.key)} pictures=${task.images.length}`);
  console.log(`  Q: ${task.prompt.slice(0, 200)}`);
  task.rows.forEach((row) => console.log(`  ${row.label}: ${row.text.slice(0, 90)}${row.image ? " [picture]" : ""}`));
  task.options.forEach((option) => console.log(`  ${option.label}: ${option.text.slice(0, 90)}${option.image ? " [picture]" : ""}${option.onImage ? " [on picture]" : ""}`));
  task.warnings.forEach((warning) => console.log(`  ! ${warning}`));
}
