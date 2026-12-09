// Turns УЦОЯО's official test PDFs into the site's data: tasks as JSON in src/data/nmt-official
// and their pictures as WebP in public/nmt. Run: npm run nmt:import [-- history-2025-1 ...]
// Needs poppler (pdftohtml) on PATH. A task that fails the schema stops the run, so a broken
// transcription never reaches a page; scripts/nmt/fixes/<slug>.json corrects single tasks.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { officialTestSchema, type OfficialMedia, type OfficialTask } from "../../src/data/nmt-official/schema";
import type { ImagePiece } from "./layout";
import { readLayout } from "./layout";
import { parseTasks, type ParsedChoice, type ParsedTask } from "./parse-tasks";
import { officialSources, type OfficialSource } from "./sources";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
const CACHE = join(ROOT, "scripts", "nmt", ".cache");
const DATA = join(ROOT, "src", "data", "nmt-official");
const PUBLIC = join(ROOT, "public");
const LATIN: Record<string, string> = { А: "a", Б: "b", В: "v", Г: "g", Д: "d" };

const slugOf = (source: OfficialSource) => `${source.subject}-${source.year}-${source.variant}`;

const download = async (url: string): Promise<string> => {
  mkdirSync(CACHE, { recursive: true });
  const file = join(CACHE, `${createHash("sha1").update(url).digest("hex").slice(0, 12)}.pdf`);
  if (existsSync(file)) return file;
  const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (fluxo.today NMT import)" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  return file;
};

// What the picture shows, from the task's own words, so the alt text says more than "image".
const pictureWord = (prompt: string): string => {
  const rules: [RegExp, string][] = [
    [/картосхем|карт[іу]/i, "Картосхема"],
    [/карикатур/i, "Карикатура"],
    [/плакат/i, "Плакат"],
    [/монет/i, "Монета"],
    [/марк/i, "Поштова марка"],
    [/портрет|діяч|постат/i, "Портрет"],
    [/картин|полотн/i, "Картина"],
    [/фото/i, "Фото"],
    [/ілюстрац|малюн/i, "Ілюстрація"],
    [/документ|джерел|уривок/i, "Документ"],
  ];
  return rules.find(([pattern]) => pattern.test(prompt))?.[1] ?? "Зображення";
};

const FULL_WIDTH = 900;
const SMALL_WIDTH = 480;
const webp = { quality: 72, effort: 6, smartSubsample: true };

// Wider than 900 px is wider than any task column (demo booklets carry print-size pictures); a
// 480 px copy serves phones through srcset.
const saveImage = async (piece: ImagePiece, src: string, alt: string, caption?: string): Promise<OfficialMedia> => {
  const target = join(PUBLIC, src);
  mkdirSync(dirname(target), { recursive: true });
  const info = await sharp(piece.file).resize({ width: FULL_WIDTH, withoutEnlargement: true }).webp(webp).toFile(target);
  const smallSrc = src.replace(/\.webp$/, `-${SMALL_WIDTH}.webp`);
  const small =
    info.width > SMALL_WIDTH * 1.2
      ? await sharp(piece.file).resize({ width: SMALL_WIDTH }).webp(webp).toFile(join(PUBLIC, smallSrc)).then(() => ({ src: smallSrc, width: SMALL_WIDTH }))
      : undefined;
  return { src, width: info.width, height: info.height, alt, ...(small ? { small } : {}), ...(caption ? { caption } : {}) };
};

const toTask = async (task: ParsedTask, slug: string, title: string): Promise<OfficialTask> => {
  const folder = `/nmt/${slug.replace(/^(\w+)-/, "$1/")}`;
  const number = String(task.number).padStart(2, "0");
  const word = pictureWord(task.prompt);
  const where = `завдання ${task.number}, ${title}`;
  const media = await Promise.all(
    task.images.map((image, index) =>
      saveImage(image.piece, `${folder}/t${number}${task.images.length > 1 ? `-${index + 1}` : ""}.webp`, `${word} до ${where}`, image.caption || undefined),
    ),
  );
  const choice = async (item: ParsedChoice, kind: "o" | "r"): Promise<OfficialTask["options"][number]> => {
    const mark = LATIN[item.label] ?? item.label;
    const saved = item.image
      ? await saveImage(item.image, `${folder}/t${number}-${kind}${mark}.webp`, `${word} ${item.label} до ${where}`)
      : undefined;
    return { label: item.label, text: item.text, ...(saved ? { media: saved } : {}), ...(item.onImage ? { onImage: true } : {}) };
  };
  return {
    number: task.number,
    kind: task.kind,
    prompt: task.prompt,
    media,
    options: await Promise.all(task.options.map((item) => choice(item, "o"))),
    rows: await Promise.all(task.rows.map((item) => choice(item, "r"))),
    keyText: task.keyText,
    key: task.key,
    ...(task.stats ? { stats: task.stats } : {}),
  };
};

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

const run = async () => {
  const wanted = process.argv.slice(2);
  const sources = officialSources.filter((source) => wanted.length === 0 || wanted.includes(slugOf(source)));
  mkdirSync(DATA, { recursive: true });
  let failed = 0;
  for (const source of sources) {
    const slug = slugOf(source);
    const pdf = await download(source.file);
    const work = join(CACHE, slug);
    rmSync(work, { recursive: true, force: true });
    const { tasks, warnings } = parseTasks(readLayout(pdf, work, source.pages), source.expected);
    const problems = [...warnings, ...tasks.flatMap((task) => task.warnings.map((warning) => `task ${task.number}: ${warning}`))];
    rmSync(join(PUBLIC, "nmt", source.subject, `${source.year}-${source.variant}`), { recursive: true, force: true });
    const topics = readTopics(source.subject);
    const converted = applyFixes(await Promise.all(tasks.map((task) => toTask(task, slug, source.title))), slug).map((task) => {
      const topic = topics[`${source.year}-${source.variant}#${task.number}`];
      return topic ? { ...task, topic } : task;
    });
    const checked = officialTestSchema.safeParse({
      slug,
      subject: source.subject,
      year: source.year,
      variant: source.variant,
      title: source.title,
      source: { report: source.report, file: source.file },
      tasks: converted,
    });
    if (!checked.success) {
      failed += 1;
      console.log(`${slug}: NOT WRITTEN`);
      checked.error.issues.forEach((issue) => console.log(`  ${issue.path.slice(0, 2).join(".")}: ${issue.message}`));
      problems.forEach((problem) => console.log(`  ${problem}`));
      continue;
    }
    const test = checked.data;
    writeFileSync(join(DATA, `${slug}.json`), `${JSON.stringify(test, null, 2)}\n`);
    const pictures = test.tasks.reduce((sum, task) => sum + task.media.length + [...task.options, ...task.rows].filter((item) => item.media).length, 0);
    console.log(`${slug}: ${test.tasks.length} tasks, ${pictures} pictures${problems.length ? `, ${problems.length} to review` : ""}`);
    problems.forEach((problem) => console.log(`  ${problem}`));
  }
  if (failed) process.exitCode = 1;
};

await run();
