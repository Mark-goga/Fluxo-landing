// Test sets made of real NMT tasks: a mock test in the NMT model's shape drawn from every past
// year, and topic sets that start with the topic's official tasks and are topped up with tasks
// built from the decks (nmt-tasks.ts) when a period has few of them.
import type { Deck } from "@site/data/decks/deck-schema";
import type { OfficialTask, OfficialTest } from "@site/data/nmt-official/schema";
import { plainText } from "@site/data/nmt-official/rich-text";
import type { DeckPracticeCopy } from "./deck-practice";
import { FULL_SET, TOPIC_SET, nmtHistorySet, type NmtSetShape, type NmtTaskCopy } from "./nmt-tasks";
import { officialQuestion, type OfficialCopy } from "./official-tasks";
import type { PlayableQuestion } from "./quiz-player";
import { shuffled, type Random } from "./random";

export type PooledTask = { task: OfficialTask; test: Pick<OfficialTest, "slug" | "title" | "passages" | "tasks"> };

const OFFICIAL_PER_TOPIC = 6;
const KINDS = ["single", "match", "order", "three"] as const;

// Demo variants repeat tasks from year to year; a task appears in the pool once, under the newest
// test that has it.
const sameTask = (task: OfficialTask) => plainText(`${task.prompt} ${task.options.map((option) => option.text).join(" ")}`).toLowerCase().replace(/[^а-яіїєґa-z0-9]+/gu, "");

export const officialPool = (tests: OfficialTest[]): PooledTask[] => {
  const seen = new Set<string>();
  return [...tests]
    .sort((a, b) => b.year - a.year)
    .flatMap((test) => test.tasks.map((task) => ({ task, test })))
    .filter((entry) => {
      const key = sameTask(entry.task);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};

const play = (entry: PooledTask, copy: OfficialCopy): PlayableQuestion => officialQuestion(entry.task, entry.test, copy, entry.test.title);

// The NMT model's 30 tasks drawn at random from every past year's official tasks.
export const officialMockSet = (pool: PooledTask[], random: Random, copy: OfficialCopy, shape: NmtSetShape = FULL_SET): PlayableQuestion[] =>
  KINDS.flatMap((kind) =>
    shuffled(
      pool.filter((entry) => entry.task.kind === kind),
      random,
    )
      .slice(0, shape[kind])
      .map((entry) => play(entry, copy)),
  );

export const topicMixedSet = (
  pool: PooledTask[],
  decks: { dates: Deck; persons: Deck },
  topic: string,
  random: Random,
  copy: OfficialCopy,
  taskCopy: NmtTaskCopy,
  practice: DeckPracticeCopy,
  trainingLabel: string,
): PlayableQuestion[] => {
  const official = shuffled(
    pool.filter((entry) => entry.task.topic === topic),
    random,
  ).slice(0, OFFICIAL_PER_TOPIC);
  const total = Object.values(TOPIC_SET).reduce((sum, count) => sum + count, 0);
  const generated = nmtHistorySet(decks, topic, random, taskCopy, practice);
  // Fewer generated single-answer tasks make room for the official ones; the other kinds stay.
  const room = Math.max(0, total - official.length);
  const others = generated.filter((task) => task.kind !== "single");
  const singles = generated.filter((task) => task.kind === "single").slice(0, Math.max(0, room - others.length));
  const training = [...singles, ...others].map((task) => ({ ...task, prompt: `<small>${trainingLabel}</small> ${task.prompt}` }));
  return [...official.map((entry) => play(entry, copy)), ...training];
};
