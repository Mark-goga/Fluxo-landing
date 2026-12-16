// Shows how the scanner reads official tests, without writing anything: task count, kinds,
// keys and every warning. Run: npm run nmt:scan-inspect [-- math-2025-1 ...] [--tasks]
import { scanSource } from "./scan-source";
import { officialSources, slugOf } from "./sources";

const args = process.argv.slice(2);
const showTasks = args.includes("--tasks");
const showPassages = args.includes("--passages");
const wanted = args.filter((arg) => !arg.startsWith("--"));
const sources = officialSources.filter((source) => source.mode === "scan" && (wanted.length === 0 || wanted.some((want) => slugOf(source).startsWith(want))));

for (const source of sources) {
  const slug = slugOf(source);
  const { scanned } = await scanSource(source);
  const kinds = scanned.tasks.reduce<Record<string, number>>((all, task) => ({ ...all, [task.kind]: (all[task.kind] ?? 0) + 1 }), {});
  const problems = scanned.tasks.flatMap((task) => task.warnings.map((warning) => `#${task.number}: ${warning}`));
  console.log(
    `${slug}: ${scanned.tasks.length} tasks ${JSON.stringify(kinds)} passages ${scanned.passages.map((passage) => `[${passage.tasks.join(",")}]`).join(" ")}${scanned.warnings.length ? ` ! ${scanned.warnings.join("; ")}` : ""}`,
  );
  problems.forEach((problem) => console.log(`  ${problem}`));
  if (showPassages) scanned.passages.forEach((passage) => console.log(`  P[${passage.tasks.join(",")}] ${passage.regions.map((region) => `${region.page}:${Math.round(region.top)}-${Math.round(region.bottom)}`).join(",")} ${passage.text.slice(0, 160)}`));
  if (showTasks)
    scanned.tasks.forEach((task) =>
      console.log(
        `  #${task.number} ${task.kind} ${task.labels.join("")} key=${task.keyText} regions=${task.regions.map((region) => `${region.page}:${Math.round(region.top)}-${Math.round(region.bottom)}`).join(",")} ${task.text.slice(0, 70)}`,
      ),
    );
}
