// NMT-format history tasks drawn from the verified dates and persons decks, in the browser and
// at build time, with no AI and no request. One set follows the NMT-2026 history model: single
// answer, matching, chronological order and "three of seven". Every string returned is safe HTML.
import type { Deck, DeckItem, DeckTopic } from "@site/data/decks/deck-schema";
import { deckQuestion, type DeckPracticeCopy } from "./deck-practice";
import { escapeHtml } from "./html";
import type { PlayableQuestion } from "./quiz-player";
import { shuffled, type Random } from "./random";

export type NmtTaskCopy = {
  matchDates: string;
  matchPersons: string;
  order: string;
  threeEvents: string;
  threePersons: string;
  correctIs: string;
  rightOrder: string;
};

export type NmtTaskKind = "single" | "match" | "order" | "three";

export type NmtTask = PlayableQuestion & { kind: NmtTaskKind };

export type NmtSetShape = Record<NmtTaskKind, number>;

// The NMT-2026 history test: 20 single, 4 matching, 3 order and 3 "three of seven" tasks.
export const FULL_SET: NmtSetShape = { single: 20, match: 4, order: 3, three: 3 };
export const TOPIC_SET: NmtSetShape = { single: 8, match: 2, order: 1, three: 1 };

const LETTERS = ["А", "Б", "В", "Г", "Д"];
const DIGITS = ["1", "2", "3", "4", "5", "6", "7"];
const MATCH_ROWS = 4;
const ORDER_SIZE = 4;
const THREE_RIGHT = 3;
const THREE_WRONG = 4;

const fill = (template: string, value: string): string => template.replace("{x}", value);
const pair = (left: string, right: string) => `${escapeHtml(left)} — ${escapeHtml(right)}`;

// A point in time the order task can sort by: one year, no century, decade or span.
export const pointYear = (front: string): number | null => {
  if (/ст\.|тис\.|-т[іи]|-х|\d\s*[–-]\s*\d/u.test(front)) return null;
  const match = front.match(/\d{3,4}/u);
  return match ? Number(match[0]) : null;
};

type Span = { from: number; to: number };

const spanOf = (topic: DeckTopic): Span => {
  const years = (topic.range.match(/\d{3,4}/gu) ?? []).map(Number);
  const to = years.at(-1) ?? 0;
  const from = /до н\. е\./u.test(topic.range) || years.length < 2 ? Number.NEGATIVE_INFINITY : (years[0] ?? to);
  return { from, to };
};

// Wrong answers of a "three of seven" task come only from periods that neither overlap nor
// touch the asked one, so no distractor can be argued into the right period.
const apart = (a: DeckTopic, b: DeckTopic): boolean => {
  const one = spanOf(a);
  const two = spanOf(b);
  return one.to < two.from || two.to < one.from;
};

const topicOf = (deck: Deck, key: string): DeckTopic | undefined => deck.topics.find((topic) => topic.key === key);

const matchTask = (
  deck: Deck,
  topic: DeckTopic,
  random: Random,
  prompt: string,
  copy: NmtTaskCopy,
): NmtTask | null => {
  const picked = shuffled(topic.items, random);
  const rows = picked.slice(0, MATCH_ROWS);
  if (rows.length < MATCH_ROWS) return null;
  const extra =
    picked[MATCH_ROWS] ??
    shuffled(
      deck.topics.filter((other) => other.key !== topic.key).flatMap((other) => other.items),
      random,
    )[0];
  if (!extra) return null;
  const options = shuffled([...rows, extra], random);
  return {
    kind: "match",
    key: `match:${rows.map((item) => item.key).join("+")}`,
    prompt: `${escapeHtml(prompt)} <small>${escapeHtml(topic.title)}</small>`,
    rows: rows.map((item) => escapeHtml(item.front)),
    options: options.map((item) => escapeHtml(item.back)),
    correct: rows.map((item) => options.indexOf(item)),
    letters: LETTERS,
    explanation: `<b>${copy.correctIs}</b> ${rows.map((item, index) => `${index + 1} — ${LETTERS[options.indexOf(item)]} (${pair(item.front, item.back)})`).join("; ")}.`,
  };
};

const orderTask = (topic: DeckTopic, random: Random, copy: NmtTaskCopy): NmtTask | null => {
  const dated = shuffled(
    topic.items.flatMap((item) => {
      const year = pointYear(item.front);
      return year === null ? [] : [{ item, year }];
    }),
    random,
  );
  const chosen = dated
    .reduce<typeof dated>((kept, entry) => (kept.some((other) => other.year === entry.year) ? kept : [...kept, entry]), [])
    .slice(0, ORDER_SIZE);
  if (chosen.length < ORDER_SIZE) return null;
  const options = shuffled(chosen, random);
  const sorted = [...chosen].sort((a, b) => a.year - b.year);
  return {
    kind: "order",
    key: `order:${chosen.map((entry) => entry.item.key).join("+")}`,
    prompt: `${escapeHtml(copy.order)} <small>${escapeHtml(topic.title)}</small>`,
    options: options.map((entry) => escapeHtml(entry.item.back)),
    correct: sorted.map((entry) => options.indexOf(entry)),
    letters: LETTERS,
    order: true,
    explanation: `<b>${copy.rightOrder}</b> ${sorted.map((entry) => pair(entry.item.front, entry.item.back)).join(" → ")}.`,
  };
};

const threeTask = (
  deck: Deck,
  topic: DeckTopic,
  random: Random,
  prompt: string,
  answer: (item: DeckItem) => string,
  copy: NmtTaskCopy,
): NmtTask | null => {
  const right = shuffled(topic.items, random).slice(0, THREE_RIGHT);
  const wrong = shuffled(
    deck.topics.filter((other) => apart(other, topic)).flatMap((other) => other.items),
    random,
  ).slice(0, THREE_WRONG);
  if (right.length < THREE_RIGHT || wrong.length < THREE_WRONG) return null;
  const options = shuffled([...right, ...wrong], random);
  return {
    kind: "three",
    key: `three:${right.map((item) => item.key).join("+")}`,
    prompt: fill(escapeHtml(prompt), `«${escapeHtml(topic.title)}» (${escapeHtml(topic.range)})`),
    options: options.map((item) => escapeHtml(answer(item))),
    correct: right.map((item) => options.indexOf(item)).sort((a, b) => a - b),
    letters: DIGITS,
    multiple: true,
    explanation: `<b>${copy.correctIs}</b> ${right.map((item) => pair(item.front, item.back)).join("; ")}.`,
  };
};

const singleTasks = (
  decks: { dates: Deck; persons: Deck },
  topicKey: string | null,
  count: number,
  random: Random,
  practice: DeckPracticeCopy,
): NmtTask[] => {
  const located = (deck: Deck) =>
    deck.topics.flatMap((topic, index) => topic.items.map((item) => ({ item, topic: index, key: topic.key })));
  const pools = [decks.dates, decks.persons].map((deck) => ({ deck, all: located(deck) }));
  const targets = shuffled(
    pools.flatMap(({ deck, all }) =>
      all.filter((entry) => topicKey === null || entry.key === topicKey).map((entry) => ({ deck, all, entry })),
    ),
    random,
  );
  return targets
    .map(({ deck, all, entry }) => deckQuestion(deck, entry, all, random, practice))
    .filter((question): question is NonNullable<typeof question> => question !== null)
    .slice(0, count)
    .map((question) => ({ ...question, kind: "single" as const, letters: LETTERS.slice(0, 4) }));
};

// Topics a task of each kind can come from: in the full set every task picks its own period.
const topicsFor = (deck: Deck, topicKey: string | null, random: Random): DeckTopic[] => {
  const only = topicKey === null ? null : topicOf(deck, topicKey);
  return only ? [only] : shuffled(deck.topics, random);
};

const drawTasks = (
  wanted: number,
  candidates: DeckTopic[],
  make: (topic: DeckTopic, attempt: number) => NmtTask | null,
): NmtTask[] => {
  const tasks: NmtTask[] = [];
  const attempts = Math.max(wanted * 4, candidates.length);
  for (let attempt = 0; attempt < attempts && tasks.length < wanted; attempt += 1) {
    const topic = candidates[attempt % candidates.length];
    if (!topic) break;
    const task = make(topic, attempt);
    if (task && !tasks.some((other) => other.key === task.key)) tasks.push(task);
  }
  return tasks;
};

export const nmtHistorySet = (
  decks: { dates: Deck; persons: Deck },
  topicKey: string | null,
  random: Random,
  copy: NmtTaskCopy,
  practice: DeckPracticeCopy,
): NmtTask[] => {
  const shape = topicKey === null ? FULL_SET : TOPIC_SET;
  const dateTopics = topicsFor(decks.dates, topicKey, random);
  const personsFor = (topic: DeckTopic) => topicOf(decks.persons, topic.key);

  const match = drawTasks(shape.match, dateTopics, (topic, attempt) => {
    const persons = personsFor(topic);
    return attempt % 2 === 1 && persons && persons.items.length >= MATCH_ROWS
      ? matchTask(decks.persons, persons, random, copy.matchPersons, copy)
      : matchTask(decks.dates, topic, random, copy.matchDates, copy);
  });
  const order = drawTasks(shape.order, dateTopics, (topic) => orderTask(topic, random, copy));
  const three = drawTasks(shape.three, dateTopics, (topic, attempt) => {
    const persons = personsFor(topic);
    return attempt % 2 === 1 && persons && persons.items.length >= THREE_RIGHT
      ? threeTask(decks.persons, persons, random, copy.threePersons, (item) => item.front, copy)
      : threeTask(decks.dates, topic, random, copy.threeEvents, (item) => item.back, copy);
  });
  const single = singleTasks(decks, topicKey, shape.single, random, practice);
  return [...single, ...match, ...order, ...three];
};

// What the result list shows as the right answer of any task.
export const taskAnswer = (task: PlayableQuestion): string => {
  const letters = task.letters ?? LETTERS;
  if (task.rows) return task.correct.map((option, row) => `${row + 1} — ${letters[option] ?? ""}`).join(", ");
  return task.correct.map((option) => letters[option] ?? "").join(task.order ? " → " : ", ");
};
