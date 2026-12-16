// Why a task or a shared text is shown as the page printed it (`scanReason`, written by
// scripts/nmt). Two kinds of reason, and only the first is a reason to keep a picture:
// - the print holds what text cannot: a drawing or a graph, a formula set in several storeys,
//   underlined words, a table, a sign the text layer lacks, shapes that mark sentences;
// - the reader could not place the text it has (a label it did not find, words left over): the
//   task is text a reader of the page could copy, and a picture of it is a defect of the import.
// The second kind is listed task by task in reader-gaps.json, and a test keeps that list from
// growing: a new one fails until the import reads the task or the list says why it is accepted.
export const PRINT_REASONS: readonly RegExp[] = [
  /^ink \d+$/,
  /^a formula set in several storeys$/,
  /^underlined words$/,
  /^a brace or a bar drawn beside the text$/,
  /^a table$/,
  /^a sign missing from the text layer/,
  /^unreadable character/,
  /^symbol font letter/,
  /^a picture inside a line of text$/,
  /^option \S+ (is not \d+ different shapes|has a raised shape)/,
  /^two options name the same shapes$/,
  /^three columns of options$/,
  /^an option of several pictures$/,
];

export const isPrintReason = (reason: string): boolean => PRINT_REASONS.some((pattern) => pattern.test(reason));

// The key of a task or a text in reader-gaps.json: "math-2026-2#16", "english-2024-1#text 2".
export const gapKey = (slug: string, what: number | string) => `${slug}#${what}`;

type Scanned = { slug: string; passages: { scanReason?: string }[]; tasks: { number: number; scan?: unknown[]; scanReason?: string }[] };

// Every task and shared text a test shows as printed for a reason of the reader, by its key.
export const readerGaps = (tests: readonly Scanned[]): Record<string, string> =>
  Object.fromEntries(
    tests
      .flatMap((test) => [
        ...test.passages.map((passage, index) => [gapKey(test.slug, `text ${index + 1}`), passage.scanReason] as const),
        ...test.tasks.filter((task) => task.scan?.length).map((task) => [gapKey(test.slug, task.number), task.scanReason] as const),
      ])
      .filter((entry): entry is readonly [string, string] => entry[1] !== undefined && !isPrintReason(entry[1]))
      .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })),
  );
