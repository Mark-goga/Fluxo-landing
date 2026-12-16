// Official tests of every subject but history: the structure (where a task is, its kind, key and
// the participants' answers) comes from the report's tables (scan-tasks.ts); the text of each task
// and shared text from the PDF's text layer (text-tasks.ts, text-passages.ts). Where the text
// layer cannot carry the print, that task or text is cut out of the page as УЦОЯО printed it (its
// number, question and options; never the report's answer table under it) and saved as WebP in
// public/nmt/<subject>/<year>-<variant>/ (tNN.webp, pNN.webp), and the reason is reported.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { SUBJECT_NAMES } from "../../src/data/nmt-official/subjects";
import { ROOT } from "./download";
import { pictureWord, saveImage } from "./images";
import { boxOf, inkOutside, rulesOf, shapesIn, shapesOfImages, withoutGlyphRules, type Box, type Ink, type Rule } from "./ink";
import { readPageSizes, type ImagePiece, type TextPiece } from "./layout";
import { rememberWords, type ParsedChoice } from "./parse-tasks";
import { plainText } from "./rich";
import { transcribePassage } from "./text-passages";
import { inRegions, numberBoxes, transcribeTask } from "./text-tasks";
import { transcribeGroups, type GroupsText } from "./text-groups";
import { scanSource, scanWorkDir } from "./scan-source";
import { labelColumn, withLabelsInScript } from "./labels";
import { clean, isDecoration, lineText, toLines } from "./parse-tasks";
import { settleRegions } from "./edges";
import type { Region, ScannedTask } from "./scan-tasks";
import { slugOf, type OfficialSource } from "./sources";

const PUBLIC = join(ROOT, "public");
// Pages are rendered at 200 DPI and every cut is kept at three quarters of that (150 DPI), so
// all tasks share one scale and a subscript in a formula stays readable.
const DPI = 200;
const KEEP = 0.75;
const MARGIN = 14;
const webp = { quality: 72, effort: 6, smartSubsample: true };

// Most tasks are black print; those are saved in greys, which halves the file.
const isColour = async (image: Buffer): Promise<boolean> => {
  const { data, info } = await sharp(image).resize({ width: 300 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixels = info.width * info.height;
  const coloured = Array.from({ length: pixels }, (_, index) => index * 3).filter((offset) => {
    const red = data[offset] ?? 0;
    const green = data[offset + 1] ?? 0;
    const blue = data[offset + 2] ?? 0;
    return Math.max(red, green, blue) - Math.min(red, green, blue) > 40;
  }).length;
  return coloured > pixels * 0.002;
};

type Media = { src: string; width: number; height: number; alt: string };

const renderPage = (pdf: string, page: number, workDir: string): string => {
  const base = join(workDir, `render-${page}`);
  const file = `${base}.png`;
  if (!existsSync(file)) execFileSync("pdftoppm", ["-r", String(DPI), "-f", String(page), "-l", String(page), "-singlefile", "-png", pdf, base]);
  return file;
};

// The part of a page between two heights, trimmed to what is printed there, with a white margin.
// `blank` covers what the page prints itself (the task's number) in white first.
const cut = async (pdf: string, region: Region, workDir: string, src: string, alt: string, blank: Box[] = []): Promise<Media | undefined> => {
  const pageFile = renderPage(pdf, region.page, workDir);
  const size = readPageSizes(workDir).get(region.page);
  if (!size) throw new Error(`no size of page ${region.page}`);
  const meta = await sharp(pageFile).metadata();
  const scale = (meta.width ?? 0) / size.width;
  const top = Math.max(0, Math.floor(region.top * scale));
  const height = Math.min((meta.height ?? 0) - top, Math.ceil((region.bottom - region.top) * scale));
  if (height < 12) return undefined;
  const covers = blank
    .filter((box) => box.page === region.page)
    .map((box) => {
      // A box is covered as far as it reaches into the cut: a picture beside the area may run on.
      const from = Math.max(0, Math.floor(box.top * scale) - top);
      const to = Math.min(height, Math.ceil(box.bottom * scale) - top);
      return { left: Math.max(0, Math.floor(box.left * scale)), top: from, width: Math.ceil((box.right - box.left) * scale), height: to - from };
    })
    .filter((box) => box.width > 0 && box.height > 0);
  const white = (box: { width: number; height: number }) => sharp({ create: { width: box.width, height: box.height, channels: 3, background: "#ffffff" } }).png().toBuffer();
  const overlays = await Promise.all(covers.map(async (box) => ({ input: await white(box), left: box.left, top: box.top })));
  const piece = await sharp(await sharp(pageFile).extract({ left: 0, top, width: meta.width ?? 0, height }).png().toBuffer())
    .composite(overlays)
    .png()
    .toBuffer();
  const trimmed = await sharp(piece)
    .trim({ background: "#ffffff", threshold: 24 })
    .toBuffer({ resolveWithObject: true })
    .catch(() => undefined);
  if (!trimmed || trimmed.info.height < 10) return undefined;
  const target = join(PUBLIC, src);
  mkdirSync(dirname(target), { recursive: true });
  const colour = await isColour(trimmed.data);
  const resized = sharp(trimmed.data)
    .extend({ top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, background: "#ffffff" })
    .resize({ width: Math.round((trimmed.info.width + MARGIN * 2) * KEEP) });
  const info = await (colour ? resized : resized.greyscale()).webp(webp).toFile(target);
  return { src, width: info.width, height: info.height, alt };
};

const words = (text: string, limit: number) => {
  if (text.length <= limit) return text;
  const short = text.slice(0, limit);
  return `${short.slice(0, short.lastIndexOf(" "))}…`;
};

// A picture belongs whole to the area that holds its middle (edges.ts). A booklet sets a figure
// beside the end of the task before it: the cut of its own area reaches up or down to take all
// of it, and what the reach takes of other areas (their words, their pictures) is covered white.
// The area beside it has that figure's part covered the same way.
const cutAll = async (pdf: string, regions: Region[], workDir: string, base: string, alt: string, blank: Box[], pieces: { texts: TextPiece[]; images: ImagePiece[] }): Promise<Media[]> => {
  const ours = (piece: TextPiece | ImagePiece) => inRegions(piece, regions);
  const cuts = await Promise.all(
    regions.map((region, index) => {
      const own = pieces.images.filter((image) => image.page === region.page && ours(image) && inRegions(image, [region]));
      const area = { page: region.page, top: Math.min(region.top, ...own.map((image) => image.top - 2)), bottom: Math.max(region.bottom, ...own.map((image) => image.top + image.height + 2)) };
      const crosses = (piece: TextPiece | ImagePiece) => piece.page === area.page && piece.top < area.bottom && piece.top + piece.height > area.top;
      // Words of other areas are covered only where the reach takes them, the band itself being
      // settled clear of them; pictures of other areas wherever they reach in.
      const reach = [
        { top: area.top, bottom: region.top },
        { top: region.bottom, bottom: area.bottom },
      ].filter((zone) => zone.bottom > zone.top);
      const foreignWords = pieces.texts
        .filter((piece) => crosses(piece) && !ours(piece))
        .map(boxOf)
        .flatMap((box) => reach.map((zone) => ({ ...box, top: Math.max(box.top, zone.top), bottom: Math.min(box.bottom, zone.bottom) })).filter((box) => box.bottom > box.top));
      const foreign = [...foreignWords, ...pieces.images.filter((image) => crosses(image) && !ours(image)).map(boxOf)];
      return cut(pdf, area, workDir, `${base}${regions.length > 1 ? `-${index + 1}` : ""}.webp`, alt, [...blank, ...foreign]);
    }),
  );
  return cuts.filter((media): media is Media => Boolean(media));
};

// A picture with words printed over it (a scheme's labels, a map's names) is cut from the
// rendered page, so its words come with it; the picture file alone lacks them.
const withPrintedWords = async (pdf: string, workDir: string, image: ImagePiece, texts: TextPiece[]): Promise<ImagePiece> => {
  const over = texts.some(
    (piece) =>
      piece.page === image.page &&
      piece.left + piece.width / 2 > image.left &&
      piece.left + piece.width / 2 < image.left + image.width &&
      piece.top + piece.height / 2 > image.top &&
      piece.top + piece.height / 2 < image.top + image.height,
  );
  if (!over) return image;
  const pageFile = renderPage(pdf, image.page, workDir);
  const size = readPageSizes(workDir).get(image.page);
  if (!size) return image;
  const meta = await sharp(pageFile).metadata();
  const scale = (meta.width ?? 0) / size.width;
  const file = join(workDir, `picture-${image.page}-${Math.round(image.top)}-${Math.round(image.left)}.png`);
  await sharp(pageFile)
    .extract({ left: Math.max(0, Math.floor(image.left * scale)), top: Math.max(0, Math.floor(image.top * scale)), width: Math.ceil(image.width * scale), height: Math.ceil(image.height * scale) })
    .png()
    .toFile(file);
  return { ...image, file };
};

// Ink outside the text and pictures, in dark pixels at 200 DPI, that a task may have and still be
// text: a speck of dust, an accent pdftohtml boxes a little short.
const INK_LIMIT = 40;

type TestPieces = { pdf: string; workDir: string; texts: TextPiece[]; images: ImagePiece[]; sizes: ReturnType<typeof readPageSizes>; folder: string; where: string };

const textTask = async (task: ScannedTask, parsed: { prompt: string; columns?: { rows?: string; options?: string }; options: ParsedChoice[]; rows: ParsedChoice[]; images: { piece: ImagePiece; caption: string }[] }, context: TestPieces, passage: number | undefined) => {
  const number = String(task.number).padStart(2, "0");
  const word = pictureWord(plainText(parsed.prompt));
  const where = `завдання ${task.number}, ${context.where}`;
  const media = await Promise.all(
    parsed.images.map(async (image, index) =>
      saveImage(
        await withPrintedWords(context.pdf, context.workDir, image.piece, context.texts),
        `${context.folder}/t${number}${parsed.images.length > 1 ? `-${index + 1}` : ""}.webp`,
        `${word} до ${where}`,
        image.caption || undefined,
      ),
    ),
  );
  const choice = async (item: ParsedChoice, kind: "o" | "r") => {
    const saved = item.image
      ? await saveImage(await withPrintedWords(context.pdf, context.workDir, item.image, context.texts), `${context.folder}/t${number}-${kind}${LATIN_FILE[item.label] ?? item.label.toLowerCase()}.webp`, `${word} ${item.label} до ${where}`)
      : undefined;
    return { label: item.label, text: item.text, ...(saved ? { media: saved } : {}), ...(item.onImage ? { onImage: true } : {}) };
  };
  return {
    number: task.number,
    kind: task.kind,
    prompt: parsed.prompt,
    ...(parsed.columns ? { columns: parsed.columns } : {}),
    media,
    ...(passage === undefined ? {} : { passage }),
    options: await Promise.all(parsed.options.map((item) => choice(item, "o"))),
    rows: await Promise.all(parsed.rows.map((item) => choice(item, "r"))),
    keyText: task.keyText,
    key: task.key,
    ...(task.answer ? { answer: task.answer } : {}),
    ...(task.stats ? { stats: task.stats } : {}),
  };
};

// Biology's three columns: the questions are the rows, each with its own three options.
const groupsTask = async (task: ScannedTask, parsed: GroupsText, context: TestPieces, passage: number | undefined) => {
  const number = String(task.number).padStart(2, "0");
  const where = `завдання ${task.number}, ${context.where}`;
  const word = pictureWord(plainText(parsed.prompt));
  const media = await Promise.all(
    parsed.images.map(async (image, index) =>
      saveImage(await withPrintedWords(context.pdf, context.workDir, image, context.texts), `${context.folder}/t${number}${parsed.images.length > 1 ? `-${index + 1}` : ""}.webp`, `${word} до ${where}`),
    ),
  );
  return {
    number: task.number,
    kind: task.kind,
    prompt: parsed.prompt,
    media,
    ...(passage === undefined ? {} : { passage }),
    options: task.labels.map((label) => ({ label, text: "" })),
    rows: task.rows.map((label, index) => ({ label, text: parsed.groups[index]?.question ?? "" })),
    groups: parsed.groups.map((group) => group.options),
    keyText: task.keyText,
    key: task.key,
    ...(task.stats ? { stats: task.stats } : {}),
  };
};

const LATIN_FILE: Record<string, string> = { А: "a", Б: "b", В: "v", Г: "g", Д: "d", Е: "e", Ж: "zh", З: "z" };

// Ukrainian's order of sentences: every option is the text's shapes, each once. An option that
// lacks one means a shape went unread.
const SHAPE = /[△○□◇⏢]/gu;
// A sign the PDF draws without a character for it (√, ≥ in some booklets) leaves its two sides
// apart in the text layer: "24 3" for 24√3, "2x – 1 0" for 2x – 1 ≥ 0. In a formula subject two
// numbers side by side mean such a sign, unless the second is a group of thousands ("10 000").
const GAP = /(?<![\d,])\d+\s+\d+(?![\d,])/gu;
const missingSign = (fields: string[]): string => {
  const found = fields
    .map(plainText)
    .flatMap((text) => Array.from(text.matchAll(GAP), (match) => match[0]))
    .find((pair) => !/^\d{1,3}\s\d{3}$/.test(pair));
  return found ? `a sign missing from the text layer between "${found}"` : "";
};
const FORMULA_SUBJECTS = new Set(["math", "physics"]);

const shapeOrderProblem = (options: ParsedChoice[], passage: string | undefined): string => {
  const orders = options.map((option) => plainText(option.text).match(SHAPE) ?? []);
  if (!orders.some((order) => order.length)) return "";
  const all = [...new Set((passage ? plainText(passage).match(SHAPE) : null) ?? orders.flat())].sort().join("");
  const raised = options.find((option) => /<su[bp]>[△○□◇⏢]/u.test(option.text));
  if (raised) return `option ${raised.label} has a raised shape`;
  // An option names one sentence ("має бути третім"), two ("в обох реченнях") or all of them in
  // order: every option the same number of shapes of the text, none twice, no two options alike.
  const count = orders[0]?.length ?? 0;
  const wrong = options.find((_, index) => {
    const order = orders[index] ?? [];
    return order.length !== count || new Set(order).size !== order.length || order.some((shape) => !all.includes(shape));
  });
  if (wrong) return `option ${wrong.label} is not ${count} different shapes of ${all}`;
  return new Set(orders.map((order) => order.join(""))).size === orders.length ? "" : "two options name the same shapes";
};

// Why an area that reads as text is still shown as printed: a drawing, underlined words, a table.
// A task in three groups (biology) draws an arrow from each group down to its box for the answer:
// that is the layout the page shows as columns, not a brace beside the text.
const drawn = ({ ink, rules }: Ink, texts: TextPiece[], images: ImagePiece[], tablesRead = 0, arrows = false): string => {
  if (ink > INK_LIMIT) return `ink ${ink}`;
  const { underlines, table, marks } = rulesOf(rules, texts, images);
  if (underlines.length) return "underlined words";
  if (marks.length && !arrows) return "a brace or a bar drawn beside the text";
  return table && !tablesRead ? "a table" : "";
};

// Labels of a task's options or rows printed in its area: some found and some not means the area
// lost part of the task (its last option under the edge, its first above it). None found is a
// task whose labels are in a picture or in the text it shares.
// Only labels set one under another count: a "2" of a formula is not row 2.
const missingLabels = (pieces: TextPiece[], labels: string[]): string => {
  if (labels.length < 2) return "";
  const found = labelColumn(pieces, labels);
  const shown = labels.filter((label) => found.has(label));
  // A label set beside a row ("1 … А …" in two columns) is in the area all the same.
  const anywhere = new Set(pieces.map((piece) => piece.text.trim().replace(/^(\S+?)[.)]?(\s.*)?$/u, "$1")));
  const missing = labels.filter((label) => !anywhere.has(label));
  return shown.length >= 2 && missing.length ? `holds labels ${shown.join("")} of ${labels.join("")}, no ${missing.join("")}` : "";
};

export const buildScanTest = async (source: OfficialSource) => {
  const slug = slugOf(source);
  const names = SUBJECT_NAMES[source.subject];
  const { pdf, pieces, scanned: found } = await scanSource(source);
  const workDir = scanWorkDir(source);
  const texts = pieces.filter((piece): piece is TextPiece => piece.kind === "text");
  const images = pieces.filter((piece): piece is ImagePiece => piece.kind === "image");
  rememberWords(texts);
  const sizes = readPageSizes(workDir);
  // No area's edge passes through print (edges.ts): the text read from an area and the picture
  // cut out of it both hold every line they touch.
  const settled = await settleRegions(
    pdf,
    workDir,
    sizes,
    [...found.tasks.map((task) => ({ name: `task ${task.number}`, regions: task.regions })), ...found.passages.map((passage, index) => ({ name: `text ${index + 1}`, regions: passage.regions }))],
    found.fences,
    images.filter((image) => !isDecoration(image)).map(boxOf),
  );
  const scanned = {
    ...found,
    tasks: found.tasks.map((task, index) => ({ ...task, regions: settled.owners[index]?.regions ?? task.regions })),
    passages: found.passages.map((passage, index) => ({ ...passage, regions: settled.owners[found.tasks.length + index]?.regions ?? passage.regions })),
  };
  const blocking: string[] = [];
  // Decoration (a booklet's band, its icons) is no picture of a task.
  const cuttable = images.filter((image) => !isDecoration(image));
  // An edge left in print stops the import only where that area is cut out as a picture.
  const edgeProblems = (name: string) => (settled.problems.get(name) ?? []).map((problem) => `${name}: shown as printed, but ${problem}`);
  const pictureBoxes = images.map(boxOf);
  // Text of the area above or below that the edge of an area cuts through: its ink is not ours.
  const edgeBoxes = (regions: Region[]) =>
    texts
      .filter((piece) => !inRegions(piece, regions) && regions.some((region) => region.page === piece.page && piece.top < region.bottom && piece.top + piece.height > region.top))
      .map(boxOf);
  // Ukrainian marks the sentences of a text with drawn shapes; they are read as their characters.
  if (source.subject === "ukrainian") {
    const regions = [...scanned.tasks.flatMap((task) => task.regions), ...scanned.passages.flatMap((passage) => passage.regions)];
    const pictured = await shapesOfImages(pdf, workDir, sizes, images.filter((image) => inRegions(image, regions)), texts);
    // A label's box may run on over the shapes after it ("А " 84 wide): a text's box covers only
    // as far as its own characters reach.
    const glyphBoxes = texts.map((piece) => {
      const box = boxOf(piece);
      const reach = piece.text.trim().length * piece.height * 0.9;
      return { ...box, right: Math.min(box.right, piece.left + reach) };
    });
    texts.push(...pictured, ...(await shapesIn(pdf, workDir, sizes, regions, [...glyphBoxes, ...images.map(boxOf)], texts)));
  }
  const folder = `/nmt/${source.subject}/${source.year}-${source.variant}`;
  const where = `${source.title}, ${names.of}`;
  const context: TestPieces = { pdf, workDir, texts, images, sizes, folder, where };
  const problems: string[] = [...scanned.warnings];
  const scannedAs: string[] = [];

  const readPassages = await Promise.all(
    scanned.passages.map(async (passage, index) => {
      const result = transcribePassage(passage, scanned.tasks, texts, images);
      // The borders of a table of a gap's options (read into the options) are not a table of the text.
      const inMask = (rule: Rule) =>
        result.ok &&
        result.masks.some((mask) => {
          const middle = (rule.from + rule.to) / 2;
          const [x, y] = rule.horizontal ? [middle, rule.at] : [rule.at, middle];
          return mask.page === rule.page && x >= mask.left - 4 && x <= mask.right + 4 && y >= mask.top - 4 && y <= mask.bottom + 4;
        });
      const passageInk = result.ok ? await inkOutside(pdf, workDir, sizes, passage.regions, [...result.boxes, ...edgeBoxes(passage.regions)], pictureBoxes, process.env.NMT_INK_DEBUG ? `${process.env.NMT_INK_DEBUG}/${slug}-p${index + 1}` : undefined) : undefined;
      const ink = passageInk ? drawn({ ...passageInk, rules: passageInk.rules.filter((rule) => !inMask(rule)) }, texts, images) : "";
      const first = passage.tasks[0];
      const last = passage.tasks.at(-1);
      const range = first === undefined ? "" : first === last ? ` ${first}` : ` ${first}–${last}`;
      const base = `${folder}/p${String(index + 1).padStart(2, "0")}`;
      if (result.ok && !ink) {
        const media = await Promise.all(result.passage.images.map((image, picture) => saveImage(image, `${base}${result.passage.images.length > 1 ? `-${picture + 1}` : ""}.webp`, `Зображення до завдань${range}, ${where}`)));
        return { data: { text: result.passage.text, media }, text: result.passage };
      }
      const reason = result.ok ? ink : result.reason;
      scannedAs.push(`text ${index + 1} (tasks${range}): ${reason}`);
      blocking.push(...edgeProblems(`text ${index + 1}`));
      const alt = `Текст до завдань${range}, ${where}${names.textual && passage.text ? `: ${words(passage.text, 280)}` : ""}`;
      const scan = await cutAll(pdf, passage.regions, workDir, base, alt, [], { texts, images: cuttable });
      return { data: { text: "", media: [], scan, scanReason: reason }, text: undefined };
    }),
  );
  // A passage that holds only what its tasks take as their own options (the ads A–H of tasks
  // 11–16) has nothing left to show; it is left out and the others keep their order.
  const visible = readPassages.map((passage) => Boolean(passage.data.scan?.length || passage.data.media.length || plainText(passage.data.text).trim()));
  const position = visible.map((_, index) => visible.slice(0, index).filter(Boolean).length);
  const shown = (index: number | undefined) => (index !== undefined && visible[index] ? position[index] : undefined);

  const tasks = await Promise.all(
    scanned.tasks.map(async (task: ScannedTask) => {
      const passage = shown(task.passage);
      const passageText = task.passage === undefined ? undefined : readPassages[task.passage]?.text;
      let reason = "no area of its own";
      if (task.kind === "groups" && task.regions.length) {
        const result = transcribeGroups(task, texts, images);
        const ink = result.ok ? drawn(await inkOutside(pdf, workDir, sizes, task.regions, [...result.boxes, ...edgeBoxes(task.regions)], pictureBoxes, process.env.NMT_INK_DEBUG ? `${process.env.NMT_INK_DEBUG}/${slug}-t${task.number}` : undefined), texts, images, 0, true) : "";
        if (result.ok && !ink) return groupsTask(task, result.task, context, passage);
        reason = result.ok ? ink : result.reason;
      } else if (task.regions.length) {
        // The lines drawn in the area first: a table's grid is read with the text.
        const { rules } = await inkOutside(pdf, workDir, sizes, task.regions, [...texts, ...images].filter((piece) => inRegions(piece, task.regions)).map(boxOf), pictureBoxes);
        const result = transcribeTask(task, texts, images, passageText?.shared, withoutGlyphRules(rules, texts));
        const ink = result.ok ? drawn(await inkOutside(pdf, workDir, sizes, task.regions, [...result.boxes, ...edgeBoxes(task.regions)], pictureBoxes, process.env.NMT_INK_DEBUG ? `${process.env.NMT_INK_DEBUG}/${slug}-t${task.number}` : undefined), texts, images, result.tables) : "";
        const shapes = result.ok
          ? shapeOrderProblem(result.task.parsed.options, passageText?.text) ||
            (FORMULA_SUBJECTS.has(source.subject) ? missingSign([result.task.prompt, ...[...result.task.parsed.options, ...result.task.parsed.rows].map((item) => item.text)]) : "")
          : "";
        if (result.ok && !ink && !shapes)
          return textTask(task, { ...result.task.parsed, prompt: result.task.prompt, ...(result.task.columns ? { columns: result.task.columns } : {}) }, context, passage);
        reason = result.ok ? ink || shapes : result.reason;
      } else if (passageText) {
        const question = passageText.questions.get(task.number);
        const options = question?.options ?? passageText.options.get(task.number);
        if (options) return textTask(task, { prompt: question?.prompt ?? "", options, rows: [], images: [] }, context, passage);
        reason = "no options of its own in the text";
      }
      scannedAs.push(`task ${task.number}: ${reason}`);
      blocking.push(...edgeProblems(`task ${task.number}`));
      const own = withLabelsInScript(
        texts.filter((piece) => inRegions(piece, task.regions)),
        [...task.labels, ...task.rows],
      );
      const cutShort = missingLabels(own, task.labels) || missingLabels(own, task.rows);
      if (cutShort) blocking.push(`task ${task.number}: shown as printed, but its area ${cutShort}`);
      const number = String(task.number).padStart(2, "0");
      const printedText = clean(toLines(own).map((line) => lineText(line.pieces)).join(" ")).replace(/^\d{1,2}\s*\.?\s*/, "");
      const alt = `Завдання ${task.number}, ${where}${names.textual && printedText ? `: ${words(printedText, 280)}` : ""}`;
      const scan = await cutAll(pdf, task.regions, workDir, `${folder}/t${number}`, alt, numberBoxes(own, task.number), { texts, images: cuttable });
      return {
        number: task.number,
        kind: task.kind,
        prompt: "",
        media: [],
        scan,
        scanReason: reason,
        ...(passage === undefined ? {} : { passage }),
        options: task.labels.map((label) => ({ label, text: "" })),
        rows: task.rows.map((label) => ({ label, text: "" })),
        keyText: task.keyText,
        key: task.key,
        ...(task.answer ? { answer: task.answer } : {}),
        ...(task.stats ? { stats: task.stats } : {}),
      };
    }),
  );
  problems.push(...scanned.tasks.flatMap((task) => task.warnings.map((warning) => `task ${task.number}: ${warning}`)));
  return {
    data: {
      slug,
      subject: source.subject,
      year: source.year,
      variant: source.variant,
      title: source.title,
      source: { page: source.page, file: source.file, ...(source.report ? { report: source.report } : {}) },
      passages: readPassages.filter((_, index) => visible[index]).map((passage) => passage.data),
      tasks,
    },
    problems,
    scannedAs,
    blocking,
  };
};
