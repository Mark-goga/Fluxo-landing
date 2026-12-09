import { z } from "zod";

// Official NMT tasks as scripts/nmt/import.ts writes them from УЦОЯО's reports. The key and the
// participants' answers are УЦОЯО's own; our part is only the transcription, which the schema
// and the import check keep honest.
export const OFFICIAL_KINDS = ["single", "match", "order", "three"] as const;

const mediaSchema = z.object({
  src: z.string().startsWith("/nmt/"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  // A narrower copy for phones, when the picture is wider than it.
  small: z.object({ src: z.string().startsWith("/nmt/"), width: z.number().int().positive() }).optional(),
  alt: z.string().min(3),
  caption: z.string().optional(),
});

const choiceSchema = z.object({
  label: z.string().min(1).max(2),
  text: z.string(),
  media: mediaSchema.optional(),
  onImage: z.boolean().optional(),
});

const statsSchema = z.object({
  picks: z.array(z.number()).optional(),
  scores: z.array(z.number()).optional(),
  pValue: z.number().optional(),
  failed: z.number().optional(),
});

const OPTION_COUNT = { single: 4, match: 5, order: 4, three: 7 } as const;
const KEY_LENGTH = { single: 1, match: 4, order: 4, three: 3 } as const;

export const officialTaskSchema = z
  .object({
    number: z.number().int().positive(),
    kind: z.enum(OFFICIAL_KINDS),
    prompt: z.string().min(5),
    media: z.array(mediaSchema),
    options: z.array(choiceSchema),
    rows: z.array(choiceSchema),
    keyText: z.string().min(1),
    key: z.array(z.number().int().nonnegative()),
    stats: statsSchema.optional(),
    topic: z.string().optional(),
  })
  .superRefine((task, context) => {
    const fail = (message: string) => context.addIssue({ code: "custom", message: `task ${task.number}: ${message}` });
    if (task.options.length !== OPTION_COUNT[task.kind]) fail(`${task.options.length} options for ${task.kind}`);
    if (task.kind === "match" && task.rows.length !== 4) fail(`${task.rows.length} rows`);
    if (task.key.length !== KEY_LENGTH[task.kind]) fail(`key ${task.keyText} has ${task.key.length} parts`);
    if (task.key.some((index) => index >= task.options.length)) fail(`key ${task.keyText} points past the options`);
    if (new Set(task.key).size !== task.key.length) fail(`key ${task.keyText} repeats an option`);
    [...task.options, ...task.rows].forEach((choice) => {
      if (!choice.text && !choice.media && !choice.onImage) fail(`choice ${choice.label} is empty`);
    });
  });

export const officialTestSchema = z.object({
  slug: z.string().regex(/^[a-z]+-\d{4}-(1|2|demo)$/),
  subject: z.enum(["history"]),
  year: z.number().int().min(2016),
  variant: z.enum(["1", "2", "demo"]),
  title: z.string(),
  source: z.object({ report: z.url(), file: z.url() }),
  tasks: z.array(officialTaskSchema).min(20),
});

export type OfficialTest = z.infer<typeof officialTestSchema>;
export type OfficialTask = z.infer<typeof officialTaskSchema>;
export type OfficialMedia = z.infer<typeof mediaSchema>;
