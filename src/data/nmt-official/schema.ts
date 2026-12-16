import { z } from "zod";
import { hasEmptyTable, isRichText, plainText } from "./rich-text";
import { NMT_SUBJECTS } from "./subjects";

// Official NMT tasks as scripts/nmt/import.ts writes them from УЦОЯО's reports. The key and the
// participants' answers are УЦОЯО's own; our part is only the transcription, which the schema
// and the import check keep honest. Tasks are text (rich-text.ts: bold, italics, indices); a task
// whose print the text layer cannot carry — a drawing, a formula set in several storeys, shapes
// that mark sentences — is the area of the PDF page as a picture (`scan`).
// "groups" is biology's choice of one option 1–3 in each of three columns ("212").
export const OFFICIAL_KINDS = ["single", "match", "order", "three", "open", "groups"] as const;

const mediaSchema = z.object({
  src: z.string().startsWith("/nmt/"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  // A narrower copy for phones, when the picture is wider than it.
  small: z.object({ src: z.string().startsWith("/nmt/"), width: z.number().int().positive() }).optional(),
  alt: z.string().min(3),
  caption: z.string().optional(),
});

const richText = z
  .string()
  .refine(isRichText, "markup other than <b>, <i>, <sup>, <sub>")
  .refine((rich) => !hasEmptyTable(rich), "an empty table (an answer grid)");

const choiceSchema = z.object({
  label: z.string().min(1).max(2),
  text: richText,
  media: mediaSchema.optional(),
  onImage: z.boolean().optional(),
});

const statsSchema = z.object({
  picks: z.array(z.number()).optional(),
  scores: z.array(z.number()).optional(),
  pValue: z.number().optional(),
  failed: z.number().optional(),
});

const KEY_LENGTH = { single: 1, match: 4, order: 4, three: 3, open: 0, groups: 3 } as const;
// A single-answer task has four or five options (А–Д), a foreign-language one up to eight
// (A–H); a match has three or four rows.
const OPTIONS = { single: [4, 8], match: [4, 8], order: [4, 4], three: [7, 7], open: [0, 0], groups: [3, 3] } as const;

export const officialTaskSchema = z
  .object({
    number: z.number().int().positive(),
    kind: z.enum(OFFICIAL_KINDS),
    prompt: richText,
    // The headings of a match's two columns ("Числовий вираз", "Проміжок").
    columns: z.object({ rows: z.string().optional(), options: z.string().optional() }).optional(),
    media: z.array(mediaSchema),
    // The task as printed, one picture per page it is on, and why it is not text (as-printed.ts).
    scan: z.array(mediaSchema).optional(),
    scanReason: z.string().min(3).optional(),
    // The shared text the task is about (an index into the test's passages).
    passage: z.number().int().nonnegative().optional(),
    // The answer to an open task, one entry per part ("72", "2").
    answer: z.array(z.string().min(1)).optional(),
    options: z.array(choiceSchema),
    rows: z.array(choiceSchema),
    // Biology's three columns as text: the rows are the columns' questions and each has its own
    // options 1–3 here; `options` then hold only the labels.
    groups: z.array(z.array(choiceSchema).length(3)).length(3).optional(),
    keyText: z.string().min(1),
    key: z.array(z.number().int().nonnegative()),
    stats: statsSchema.optional(),
    topic: z.string().optional(),
  })
  .superRefine((task, context) => {
    const fail = (message: string) => context.addIssue({ code: "custom", message: `task ${task.number}: ${message}` });
    const scanned = task.scan !== undefined;
    if (scanned && task.scan?.length && !task.scanReason) fail("shown as printed without a reason");
    if (!scanned && task.scanReason) fail("a reason to show as printed on a task read as text");
    // A gap of a shared text has no question of its own: the text is the question.
    if (!scanned && task.passage === undefined && plainText(task.prompt).length < 5) fail("no prompt");
    const [fewest, most] = OPTIONS[task.kind];
    if (task.options.length < fewest || task.options.length > most) fail(`${task.options.length} options for ${task.kind}`);
    if (task.kind === "match" && (task.rows.length < 3 || task.rows.length > 4)) fail(`${task.rows.length} rows`);
    if (task.kind === "groups" && task.rows.length !== 3) fail(`${task.rows.length} groups`);
    const keyLength = task.kind === "match" ? task.rows.length : KEY_LENGTH[task.kind];
    if (task.key.length !== keyLength) fail(`key ${task.keyText} has ${task.key.length} parts`);
    if (task.kind === "open" && !task.answer?.length) fail("an open task without its answer");
    if (task.key.some((index) => index >= task.options.length)) fail(`key ${task.keyText} points past the options`);
    if (task.kind !== "groups" && new Set(task.key).size !== task.key.length) fail(`key ${task.keyText} repeats an option`);
    if (task.groups && task.kind !== "groups") fail("groups on a task of another kind");
    if (task.kind === "groups" && !scanned && !task.groups) fail("three columns without their options");
    [...(task.groups ? [] : task.options), ...task.rows, ...(task.groups ?? []).flat()].forEach((choice) => {
      if (!scanned && !choice.text && !choice.media && !choice.onImage) fail(`choice ${choice.label} is empty`);
    });
  });

// A text several tasks are about: its text with its line breaks and pictures, or the area of the
// page as printed (`scan`) where the text layer cannot carry it. A page УЦОЯО printed as one
// picture (the ads of a German test) is that picture alone.
const passageSchema = z
  .object({ text: richText, media: z.array(mediaSchema), scan: z.array(mediaSchema).min(1).optional(), scanReason: z.string().min(3).optional() })
  .refine((passage) => passage.scan !== undefined || passage.media.length > 0 || plainText(passage.text).trim().length > 0, "a passage with neither text, picture nor scan")
  .refine((passage) => (passage.scan === undefined) === (passage.scanReason === undefined), "a scanned passage carries the reason it is not text");

export const officialTestSchema = z
  .object({
    slug: z.string().regex(/^[a-z]+-\d{4}-(1|2|demo)$/),
    subject: z.enum(NMT_SUBJECTS),
    year: z.number().int().min(2016),
    variant: z.enum(["1", "2", "demo"]),
    title: z.string(),
    // The page УЦОЯО publishes the file on, the file itself and the report with the answers.
    source: z.object({ page: z.url(), file: z.url(), report: z.url().optional() }),
    passages: z.array(passageSchema).default([]),
    tasks: z.array(officialTaskSchema).min(20),
  })
  .superRefine((test, context) => {
    test.tasks.forEach((task) => {
      if (task.passage !== undefined && !test.passages[task.passage]) context.addIssue({ code: "custom", message: `task ${task.number}: no passage ${task.passage}` });
      if (task.scan !== undefined && !task.scan.length && task.passage === undefined) context.addIssue({ code: "custom", message: `task ${task.number}: nothing to show` });
    });
  });

export type OfficialTest = z.infer<typeof officialTestSchema>;
export type OfficialTask = z.infer<typeof officialTaskSchema>;
export type OfficialMedia = z.infer<typeof mediaSchema>;
export type OfficialPassage = z.infer<typeof passageSchema>;
