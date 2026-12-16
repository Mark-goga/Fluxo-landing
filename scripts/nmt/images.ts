// Pictures of the official tasks as WebP in public/nmt: a 900 px copy and, for a wider one, a
// 480 px copy for phones.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import sharp from "sharp";
import type { OfficialMedia, OfficialTask } from "../../src/data/nmt-official/schema";
import { ROOT } from "./download";
import type { ImagePiece } from "./layout";
import type { ParsedChoice, ParsedTask } from "./parse-tasks";

const PUBLIC = join(ROOT, "public");
const LATIN: Record<string, string> = { А: "a", Б: "b", В: "v", Г: "g", Д: "d" };

// What the picture shows, from the task's own words, so the alt text says more than "image".
export const pictureWord = (prompt: string): string => {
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
export const saveImage = async (piece: ImagePiece, src: string, alt: string, caption?: string): Promise<OfficialMedia> => {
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


export const toTask = async (task: ParsedTask, slug: string, title: string): Promise<OfficialTask> => {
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
