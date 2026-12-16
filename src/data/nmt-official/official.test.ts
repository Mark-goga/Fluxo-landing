import assert from "node:assert/strict";
import sharp from "sharp";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { officialTestSchema, type OfficialTask, type OfficialTest } from "./schema";
import { hasEmptyTable, plainText } from "./rich-text";
import { isPrintReason, readerGaps } from "./as-printed";
import { isTestFile } from "./files";
import { answerText, fullShare, hardestTasks, officialQuestion, statsText, type OfficialCopy } from "../../lib/tools/official-tasks";
import { officialSources, slugOf } from "../../../scripts/nmt/sources";
import { subjectContentUk } from "../tools/nmt-subjects-uk";
import { NMT_SUBJECTS, type NmtSubject } from "./subjects";
const DATA = join(process.cwd(), "src", "data", "nmt-official");
const tests: OfficialTest[] = readdirSync(DATA)
  .filter((name) => /^history-.+\.json$/.test(name))
  .map((name) => officialTestSchema.parse(JSON.parse(readFileSync(join(DATA, name), "utf8"))));
const copy: OfficialCopy = { rightAnswer: "Правильна відповідь:", share: "Так відповіли {value} учасників.", commonMistake: "Найчастіша помилка — {letter} ({value}).", fullScore: "Повністю правильно — {value} учасників.", noStats: "", context: "Текст до завдань {range}" };
const PUBLIC = join(process.cwd(), "public");

describe("official NMT history tests", () => {
  it("has every variant of every year, demos included", () => {
    assert.deepEqual(tests.map((test) => test.slug).sort(), [
      "history-2022-1",
      ...[2023, 2024, 2025, 2026].flatMap((year) => [`history-${year}-1`, `history-${year}-2`, `history-${year}-demo`]),
    ].sort());
  });

  it("numbers the tasks 1..N with the NMT model's kinds in order", () => {
    tests.forEach((test) => {
      assert.deepEqual(test.tasks.map((task) => task.number), test.tasks.map((_, index) => index + 1), test.slug);
      if (test.tasks.length === 30) {
        const kinds = test.tasks.map((task) => task.kind);
        assert.deepEqual(kinds, [...Array(20).fill("single"), ...Array(4).fill("match"), ...Array(3).fill("order"), ...Array(3).fill("three")], test.slug);
      }
    });
  });

  it("agrees with the report: the share of right answers to a single-answer task is its P-value", () => {
    tests.forEach((test) =>
      test.tasks
        .filter((task) => task.kind === "single" && task.stats?.picks?.length)
        .forEach((task) => {
          const right = task.stats?.picks?.[task.key[0] ?? -1];
          assert.ok(right !== undefined && Math.abs(right - (task.stats?.pValue ?? -1)) < 0.5, `${test.slug} #${task.number}: key ${task.keyText}, picks ${task.stats?.picks}, P ${task.stats?.pValue}`);
        }),
    );
  });

  it("has every picture on disk", () => {
    tests.forEach((test) =>
      test.tasks.forEach((task) =>
        [...task.media, ...[...task.options, ...task.rows].flatMap((item) => (item.media ? [item.media] : []))].forEach((media) =>
          assert.ok(existsSync(join(PUBLIC, media.src)), `${test.slug} #${task.number}: ${media.src}`),
        ),
      ),
    );
  });

  it("turns every task into a playable question with the key inside the options", () => {
    tests.forEach((test) =>
      test.tasks.forEach((task) => {
        const question = officialQuestion(task, test, copy);
        question.correct.forEach((index) => assert.ok(index >= 0 && index < question.options.length));
        if (task.kind === "match") assert.equal(question.rows?.length, 4);
        assert.ok(answerText(task).length > 0);
      }),
    );
  });

  it("writes the answer and the participants' numbers the way the report has them", () => {
    const test = tests.find((item) => item.slug === "history-2025-1");
    assert.ok(test);
    const first = test.tasks[0];
    assert.ok(first);
    assert.equal(answerText(first), "Г");
    assert.equal(statsText(first, copy), "Так відповіли 37,2 % учасників. Найчастіша помилка — А (29,1 %).");
    const match = test.tasks.find((task) => task.number === 22);
    assert.ok(match);
    assert.equal(answerText(match), "1 — Г, 2 — Б, 3 — А, 4 — Д");
    // Task 22 (match): 9,5 % got all four pairs right, fewer than the 20,3 % who solved task 17.
    assert.equal(hardestTasks(test, 1)[0]?.number, 22);
  });
});

// Every other subject is read from the PDF's text layer like history; only a task or a shared text
// that text cannot hold (a drawing, a stacked formula) is kept as a picture cut out of the PDF.
const others: OfficialTest[] = readdirSync(DATA)
  .filter((name) => isTestFile(name) && !name.startsWith("history-"))
  .map((name) => officialTestSchema.parse(JSON.parse(readFileSync(join(DATA, name), "utf8"))));
const picturesOf = (test: OfficialTest) => [
  ...test.passages.flatMap((passage) => [...passage.media, ...(passage.scan ?? [])]),
  ...test.tasks.flatMap((task) => [...(task.scan ?? []), ...task.media, ...[...task.options, ...task.rows].flatMap((item) => (item.media ? [item.media] : []))]),
];
const asText = (task: OfficialTask) => task.scan === undefined;

describe("official NMT tests of the other subjects", () => {
  it("has a test for every source the import knows", () => {
    const expected = officialSources.filter((source) => source.subject !== "history").map(slugOf).sort();
    assert.deepEqual(others.map((test) => test.slug).sort(), expected);
  });

  it("credits the page that publishes the file and the file itself", () => {
    const bySlug = new Map(officialSources.map((source) => [slugOf(source), source]));
    others.forEach((test) => {
      const source = bySlug.get(test.slug);
      assert.ok(source, test.slug);
      assert.equal(test.source.page, source.page, test.slug);
      assert.equal(test.source.file, source.file, test.slug);
    });
  });

  it("has every picture on disk", () => {
    others.forEach((test) => picturesOf(test).forEach((media) => assert.ok(existsSync(join(PUBLIC, media.src)), `${test.slug}: ${media.src}`)));
  });

  it("shows every task: its text, its picture, or the text it is about", () => {
    others.forEach((test) =>
      test.tasks.forEach((task) => {
        const ownText = asText(task) && (plainText(task.prompt).trim().length > 0 || task.options.every((option) => plainText(option.text).trim() || option.media));
        assert.ok(ownText || task.scan?.length || task.passage !== undefined, `${test.slug} #${task.number}`);
      }),
    );
  });

  it("keeps the marks that carry meaning: the stressed vowel in bold", () => {
    const test = others.find((item) => item.slug === "ukrainian-2026-1");
    const first = test?.tasks.find((task) => task.number === 2);
    assert.ok(first && asText(first), "ukrainian-2026-1 #2 is text");
    assert.ok([first.prompt, ...first.options.map((option) => option.text)].some((text) => /\p{L}<b>\p{L}<\/b>\p{L}/u.test(text)), first.options.map((option) => option.text).join(" | "));
  });

  it("reads the language tests as text: a passage, its gaps and its questions", () => {
    ["english-2026-1", "german-2026-demo"].forEach((slug) => {
      const test = others.find((item) => item.slug === slug);
      assert.ok(test, slug);
      assert.ok(test.tasks.every(asText), `${slug}: ${test.tasks.filter((task) => !asText(task)).map((task) => task.number)}`);
      assert.ok(test.passages.every((passage) => !passage.scan && plainText(passage.text).length > 200), slug);
    });
  });

  // A picture of a task only where the print holds what text cannot: the share of tasks read as
  // text stays at least where the import got it.
  const TEXT_SHARE: Record<Exclude<NmtSubject, "history">, number> = {
    math: 0.66,
    physics: 0.87,
    chemistry: 0.86,
    biology: 0.9,
    geography: 0.9,
    ukrainian: 0.96,
    literature: 0.99,
    english: 0.94,
    german: 0.91,
    french: 0.94,
    spanish: 0.96,
  };
  it("reads most tasks of every subject as text", () => {
    (Object.keys(TEXT_SHARE) as (keyof typeof TEXT_SHARE)[]).forEach((subject) => {
      const tasks = others.filter((test) => test.subject === subject).flatMap((test) => test.tasks);
      const share = tasks.filter(asText).length / tasks.length;
      assert.ok(share >= TEXT_SHARE[subject], `${subject}: ${(share * 100).toFixed(1)} % as text`);
    });
  });

  // Where the report itself disagrees with its own numbers, the task is listed with what it prints.
  const REPORT_OWN = new Set([
    // Report on NMT-2022 math, task 11: А 38,6 %, P-value 38,1, not done 61,9.
    "math-2022-1#11",
  ]);

  it("agrees with the report: the share of right answers to a single-answer task is its P-value", () => {
    others.forEach((test) =>
      test.tasks
        .filter((task) => task.kind === "single" && task.stats?.picks?.length && task.stats.pValue !== undefined && !REPORT_OWN.has(`${test.slug}#${task.number}`))
        .forEach((task) => {
          const right = task.stats?.picks?.[task.key[0] ?? -1];
          assert.ok(right !== undefined && Math.abs(right - (task.stats?.pValue ?? -1)) < 0.5, `${test.slug} #${task.number}: key ${task.keyText}, picks ${task.stats?.picks}, P ${task.stats?.pValue}`);
        }),
    );
  });

  it("turns every task into a playable question with the key inside the options", () => {
    others.forEach((test) =>
      test.tasks.forEach((task) => {
        const question = officialQuestion(task, test, copy);
        question.correct.forEach((index) => assert.ok(index >= 0 && index < question.options.length, `${test.slug} #${task.number}`));
        assert.ok(answerText(task).length > 0, `${test.slug} #${task.number}`);
      }),
    );
  });

  it("matches the subject page: as many tasks as the latest test has", () => {
    NMT_SUBJECTS.filter((subject) => subject !== "history").forEach((subject) => {
      const latest = others.filter((test) => test.subject === subject && test.variant === "1").sort((a, b) => b.year - a.year)[0];
      assert.ok(latest, subject);
      assert.equal(subjectContentUk[subject].stats.tasks, latest.tasks.length, subject);
    });
  });

  // A match task's P-value is its average share of points; "the hardest task" is about full answers.
  it("ranks the hardest tasks by the share of full answers, not by the P-value", () => {
    const test = others.find((item) => item.slug === "physics-2026-1");
    assert.ok(test);
    const [hardest] = hardestTasks(test, 1);
    assert.equal(hardest?.number, 16);
    assert.equal(fullShare(hardest!), 7.2);
    assert.equal(hardest?.stats?.pValue, 21.7);
  });
});

// The import's defects found on the pages (tasks/…/Fluxo landing and app/task.md): each kind is
// checked on every test, and the tasks they were found on are pinned.
describe("official tasks as the pages show them", () => {
  const all = [...tests, ...others];
  const task = (slug: string, number: number): OfficialTask => {
    const found = all.find((test) => test.slug === slug)?.tasks.find((item) => item.number === number);
    assert.ok(found, `${slug} #${number}`);
    return found;
  };
  const richOf = (test: OfficialTest) => [
    ...test.passages.map((passage, index) => [`text ${index + 1}`, passage.text] as const),
    ...test.tasks.flatMap((item) => [item.prompt, ...[...item.options, ...item.rows].map((choice) => choice.text)].map((text) => [`#${item.number}`, text] as const)),
  ];

  // The page reserves a picture's box from the data's width and height: a file of another size
  // is drawn stretched or leaves the page jumping.
  it("has every picture file at the size the data gives it", async () => {
    const media = all.flatMap((test) => [
      ...test.passages.flatMap((passage) => [...passage.media, ...(passage.scan ?? [])]),
      ...test.tasks.flatMap((item) => [...(item.scan ?? []), ...item.media, ...[...item.options, ...item.rows, ...(item.groups ?? []).flat()].flatMap((choice) => (choice.media ? [choice.media] : []))]),
    ]);
    const files = [
      ...new Map(
        media.flatMap((item): [string, { width: number; height?: number }][] => [[item.src, { width: item.width, height: item.height }], ...(item.small ? [[item.small.src, { width: item.small.width }] as [string, { width: number }]] : [])]),
      ).entries(),
    ];
    const wrong = (
      await Promise.all(
        files.map(async ([src, size]) => {
          const { width, height } = await sharp(join(PUBLIC, src)).metadata();
          return width === size.width && (size.height === undefined || height === size.height) ? [] : [`${src}: ${width}×${height}, the data says ${size.width}×${size.height ?? "?"}`];
        }),
      )
    ).flat();
    assert.deepEqual(wrong, []);
  });

  it("never shows an empty table: the booklet's answer grid is not part of a task", () => {
    const empty = all.flatMap((test) => richOf(test).filter(([, text]) => hasEmptyTable(text)).map(([where]) => `${test.slug} ${where}`));
    assert.deepEqual(empty, []);
  });

  it("says why every task and text shown as printed is not text", () => {
    const silent = all.flatMap((test) => [
      ...test.tasks.filter((item) => item.scan?.length && !item.scanReason).map((item) => `${test.slug} #${item.number}`),
      ...test.passages.filter((passage) => passage.scan && !passage.scanReason).map((_, index) => `${test.slug} text ${index + 1}`),
    ]);
    assert.deepEqual(silent, []);
  });

  // A task shown as printed because the reader lost its text is a defect, not a choice: the list
  // only shrinks. After an import that reads more, `npm run nmt:gaps` writes it anew.
  it("shows no more tasks as printed for a reason of the reader than reader-gaps.json lists", () => {
    const listed = JSON.parse(readFileSync(join(DATA, "reader-gaps.json"), "utf8")) as Record<string, string>;
    const found = readerGaps(all);
    const added = Object.keys(found).filter((key) => !(key in listed));
    const stale = Object.keys(listed).filter((key) => !(key in found));
    assert.deepEqual(added.map((key) => `${key}: ${found[key]}`), [], "new tasks shown as printed for a reason of the reader");
    assert.deepEqual(stale, [], "read as text now or shown for what the print holds: run npm run nmt:gaps");
  });

  it("reads geography 2026-1 № 13 as text, the chart as its picture and all four options", () => {
    const item = task("geography-2026-1", 13);
    assert.equal(item.scan, undefined, item.scanReason ?? "");
    assert.match(plainText(item.prompt), /^Проаналізуйте/);
    assert.equal(item.media.length, 1);
    assert.deepEqual(item.options.map((option) => `${option.label} ${plainText(option.text)}`), ["А Індія", "Б Китай", "В США", "Г Німеччина"]);
  });

  it("reads physics 2026-1 № 16 as text: three rows and five options", () => {
    const item = task("physics-2026-1", 16);
    assert.equal(item.scan, undefined, item.scanReason ?? "");
    assert.deepEqual(item.rows.map((row) => row.label), ["1", "2", "3"]);
    assert.deepEqual(item.options.map((option) => option.label), ["А", "Б", "В", "Г", "Д"]);
    assert.ok([...item.rows, ...item.options].every((choice) => plainText(choice.text).trim()), "every row and option has its text");
  });

  it("leaves the answer grid out of math 2026-2 № 18", () => {
    const item = task("math-2026-2", 18);
    assert.equal(item.scan, undefined, item.scanReason ?? "");
    assert.ok(!item.prompt.includes("<table"), item.prompt);
    assert.equal(item.options.length, 5);
  });

  it("shows math 2026-2 № 15 and № 8 as printed only for what text cannot hold, with every option", () => {
    [15, 8].forEach((number) => {
      const item = task("math-2026-2", number);
      assert.ok(item.scan?.length && item.scanReason && isPrintReason(item.scanReason), `#${number}: ${item.scanReason}`);
      assert.deepEqual(item.options.map((option) => option.label), ["А", "Б", "В", "Г", "Д"], `#${number}`);
    });
  });

  it("gives geography 2024-2 № 27 its last option and № 28 none of it", () => {
    const item = task("geography-2024-2", 27);
    assert.equal(item.scan, undefined, item.scanReason ?? "");
    assert.equal(plainText(item.options.at(-1)?.text ?? ""), "ревіталізацію міського простору");
    assert.equal(item.options.length, 7);
    const next = task("geography-2024-2", 28);
    assert.ok(!plainText(next.prompt).includes("ревіталізацію"), next.prompt);
  });

  // The heading of the table of keys ("Правильні відповіді до завдань…", set without spaces in
  // some PDFs) closes the last task; it is never part of one.
  it("keeps the heading of the table of keys out of every task and text", () => {
    const heading = /Правильн\p{L}*\s*відповід\p{L}*\s*до\s*завдань/iu;
    const leaked = all.flatMap((test) => richOf(test).filter(([, text]) => heading.test(plainText(text))).map(([where]) => `${test.slug} ${where}`));
    assert.deepEqual(leaked, []);
    assert.equal(plainText(task("ukrainian-2023-2", 30).options.at(-1)?.text ?? ""), "Музика стимулює центри задоволення в мозку, а ритмічні рухи під неї активують сенсорні та рухові центри.");
  });

  // Some PDFs set a line's words without spaces ("Хижірослиникомпенсуютьнестачу…"): the import
  // spaces them (scripts/nmt/layout.ts). The longest real word in the tests is a German compound
  // of 29 letters ("Uebersetzungsdienstleistungen").
  it("never glues the words of a line together", () => {
    const glued = all.flatMap((test) =>
      richOf(test).flatMap(([where, text]) => (plainText(text).match(/\p{L}{32,}/gu) ?? []).map((run) => `${test.slug} ${where}: ${run}`)),
    );
    assert.deepEqual(glued, []);
  });

  it("reads a statement of a shared list to its end, over the lines it runs on", () => {
    const options = task("spanish-2023-demo", 12).options.map((option) => plainText(option.text));
    assert.match(options[1] ?? "", /Yo prefiero, antes de llamar a un sitio, informarme por Internet\.$/);
    assert.match(options[5] ?? "", /que lleve una vida activa\.$/);
  });
});
