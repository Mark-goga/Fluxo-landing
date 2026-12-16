// Turns УЦОЯО's official test PDFs into the site's data: tasks as JSON in src/data/nmt-official
// and their pictures as WebP in public/nmt. Run: npm run nmt:import [-- history-2025-1 math ...]
// (a slug or its start). Needs poppler (pdftohtml, pdftoppm) on PATH. History is transcribed as
// text (parse-tasks.ts); every other subject takes its structure from the report's tables and
// its text from the PDF's text layer, a task at a time (scan-import.ts, text-tasks.ts), and is cut
// out as printed only where the text layer cannot carry it. A task that fails the schema stops
// the run, so a broken transcription never reaches a page; scripts/nmt/fixes/<slug>.json corrects single tasks.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { officialTestSchema, type OfficialTask } from "../../src/data/nmt-official/schema";
import { toTask } from "./images";
import { readLayout } from "./layout";
import { parseTasks } from "./parse-tasks";
import { CACHE, cachedPdf, ROOT } from "./download";
import { buildScanTest } from "./scan-import";
import { officialSources, slugOf, type OfficialSource } from "./sources";
import { CYRILLIC_TO_LATIN } from "./labels";

const DATA = join(ROOT, "src", "data", "nmt-official");
// A foreign-language booklet sometimes sets a Cyrillic letter that looks Latin inside an English,
// German, French or Spanish word ("Рor favor", "сolourant"): such a word is all Latin.
const FOREIGN = new Set(["english", "german", "french", "spanish"]);
const latinWords = (text: string): string =>
  text.replace(/\p{L}+/gu, (word) =>
    /[A-Za-z]/.test(word) && Array.from(word).every((letter) => /[A-Za-z\u00C0-\u024F]/.test(letter) || CYRILLIC_TO_LATIN[letter] !== undefined)
      ? Array.from(word).map((letter) => CYRILLIC_TO_LATIN[letter] ?? letter).join("")
      : word,
  );
const PUBLIC = join(ROOT, "public");

// A fix replaces text the PDF gives badly: a word set without spaces, a cartoon's hand-drawn
// lettering. `captions` go to the task's pictures in order.
type Fix = Partial<Pick<OfficialTask, "prompt" | "topic">> & { options?: Record<string, string>; rows?: Record<string, string>; captions?: string[] };

const applyFixes = (tasks: OfficialTask[], slug: string): OfficialTask[] => {
  const file = join(ROOT, "scripts", "nmt", "fixes", `${slug}.json`);
  if (!existsSync(file)) return tasks;
  const fixes = JSON.parse(readFileSync(file, "utf8")) as Record<string, Fix>;
  return tasks.map((task) => {
    const fix = fixes[String(task.number)];
    if (!fix) return task;
    const patch = (items: OfficialTask["options"], texts?: Record<string, string>) =>
      items.map((item) => (texts?.[item.label] === undefined ? item : { ...item, text: texts[item.label] ?? item.text }));
    return {
      ...task,
      ...(fix.prompt ? { prompt: fix.prompt } : {}),
      ...(fix.topic ? { topic: fix.topic } : {}),
      options: patch(task.options, fix.options),
      rows: patch(task.rows, fix.rows),
      media: task.media.map((media, index) => (fix.captions?.[index] ? { ...media, caption: fix.captions[index] } : media)),
    };
  });
};

// The program topic of each task ("2025-1#17": "postwar-destalinization"), set by reading the
// task; a task that spans several periods has none and stays out of the topic tests.
const readTopics = (subject: string): Record<string, string> => {
  const file = join(ROOT, "scripts", "nmt", "topics", `${subject}.json`);
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Record<string, string>) : {};
};

const buildTextTest = async (source: OfficialSource) => {
  const slug = slugOf(source);
  const pdf = await cachedPdf(source.file);
  const work = join(CACHE, slug);
  rmSync(work, { recursive: true, force: true });
  const { tasks, warnings } = parseTasks(readLayout(pdf, work, source.pages), source.expected ?? 30);
  const problems = [...warnings, ...tasks.flatMap((task) => task.warnings.map((warning) => `task ${task.number}: ${warning}`))];
  const topics = readTopics(source.subject);
  const converted = applyFixes(await Promise.all(tasks.map((task) => toTask(task, slug, source.title))), slug).map((task) => {
    const topic = topics[`${source.year}-${source.variant}#${task.number}`];
    return topic ? { ...task, topic } : task;
  });
  return {
    data: {
      slug,
      subject: source.subject,
      year: source.year,
      variant: source.variant,
      title: source.title,
      source: { page: source.page, file: source.file, ...(source.report ? { report: source.report } : {}) },
      tasks: converted,
    },
    problems,
  };
};

const importOne = async (source: OfficialSource): Promise<boolean> => {
  const slug = slugOf(source);
  // The pictures of the last good import are kept aside and put back when this one fails, so a
  // failed run never leaves the written JSON pointing at deleted files.
  const folder = join(PUBLIC, "nmt", source.subject, `${source.year}-${source.variant}`);
  const kept = `${folder}.previous`;
  rmSync(kept, { recursive: true, force: true });
  if (existsSync(folder)) renameSync(folder, kept);
  const restore = () => {
    rmSync(folder, { recursive: true, force: true });
    if (existsSync(kept)) renameSync(kept, folder);
  };
  const built = await (source.mode === "scan" ? buildScanTest(source) : buildTextTest(source).then((result) => ({ ...result, scannedAs: [] as string[], blocking: [] as string[] }))).catch((error: unknown) => {
    restore();
    throw error;
  });
  const { data, problems, scannedAs, blocking } = built;
  const checked = officialTestSchema.safeParse(data);
  // A cut through print or a scan short of its options is never published (edges.ts).
  if (!checked.success || blocking.length) {
    restore();
    console.log(`${slug}: NOT WRITTEN`);
    if (!checked.success) checked.error.issues.forEach((issue) => console.log(`  ${issue.path.slice(0, 2).join(".")}: ${issue.message}`));
    blocking.forEach((problem) => console.log(`  ! ${problem}`));
    problems.forEach((problem) => console.log(`  ${problem}`));
    return false;
  }
  rmSync(kept, { recursive: true, force: true });
  const test = checked.data;
  const foreign = FOREIGN.has(source.subject);
  writeFileSync(join(DATA, `${slug}.json`), `${JSON.stringify(test, (_key, value: unknown) => (foreign && typeof value === "string" ? latinWords(value) : value), 2)}\n`);
  const pictures =
    test.passages.reduce((sum, passage) => sum + passage.media.length, 0) +
    test.passages.reduce((sum, passage) => sum + (passage.scan?.length ?? 0), 0) +
    test.tasks.reduce((sum, task) => sum + task.media.length + (task.scan?.length ?? 0) + [...task.options, ...task.rows].filter((item) => item.media).length, 0);
  const asText = test.tasks.filter((task) => task.scan === undefined).length;
  console.log(`${slug}: ${test.tasks.length} tasks (${asText} as text), ${pictures} pictures${problems.length ? `, ${problems.length} to review` : ""}`);
  problems.forEach((problem) => console.log(`  ${problem}`));
  scannedAs.forEach((reason) => console.log(`  as printed: ${reason}`));
  return true;
};

// Each test is imported in a process of its own. The transcription keeps the words of the test
// it reads (parse-tasks.ts, for the hyphens at line ends) in one place per process; two tests read
// side by side in one process mixed their words, and a test came out differently depending on
// which others were imported with it.
const importApart = (source: OfficialSource): Promise<{ ok: boolean; output: string }> =>
  new Promise((resolve) => {
    execFile(process.execPath, [...process.execArgv, fileURLToPath(import.meta.url), "--one", slugOf(source)], { maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) =>
      resolve({ ok: !error, output: `${stdout}${error ? stderr : ""}` }),
    );
  });

const run = async () => {
  const args = process.argv.slice(2);
  mkdirSync(DATA, { recursive: true });
  const one = args[0] === "--one" ? officialSources.find((source) => slugOf(source) === args[1]) : undefined;
  if (one) {
    if (!(await importOne(one))) process.exitCode = 1;
    return;
  }
  const sources = officialSources.filter((source) => args.length === 0 || args.some((want) => slugOf(source).startsWith(want)));
  // Four tests at a time: each renders its pages with pdftoppm.
  const results: boolean[] = [];
  for (let index = 0; index < sources.length; index += 4) {
    const batch = await Promise.all(sources.slice(index, index + 4).map(importApart));
    batch.forEach((result) => process.stdout.write(result.output));
    results.push(...batch.map((result) => result.ok));
  }
  if (results.includes(false)) process.exitCode = 1;
};

await run();
