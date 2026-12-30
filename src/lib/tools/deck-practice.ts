// Cards and test questions built from a verified NMT deck, with no AI and no request: the
// page renders a first set at build time and the browser draws new sets from the same data.
// Every string returned here is safe HTML.
import type { Deck, DeckItem } from "@site/data/decks/deck-schema";
import { dateLabel, hasYear, yearsLabel } from "./date-label";
import { escapeHtml } from "./html";
import { shuffled, type Random } from "./random";
import { parseStress, stressedWordsHtml, stressHtml, stressTextHtml, vowelPositions } from "./stress";

export type DeckPracticeCopy = {
  cardHint: string;
  cardPrompt: Record<Deck["kind"], string>;
  dateWhat: string;
  dateWhen: string;
  personWho: string;
  personWhat: string;
  formulaWhich: string;
  formulaWhat: string;
  stressWhere: string;
  correctIs: string;
  othersAre: string;
  both: string;
  onSheet: string;
  sheetHint: string;
  // A verb or pair deck asks its own question: "{x}: які друга і третя форми?".
  ask?: { card: string; which: string; what: string };
};

export type PracticeCard = {
  key: string;
  topic: string;
  kicker: string;
  front: string;
  hint: string;
  back: string;
  backSub: string;
};

export type PracticeQuestion = {
  key: string;
  prompt: string;
  options: string[];
  correct: number[];
  explanation: string;
};

const OPTION_COUNT = 4;
const STRESS_OPTION_COUNT = 3;

const fill = (template: string, value: string): string => template.replace("{x}", value);

type Located = { item: DeckItem; topic: number };

// An item as the page writes it: the years of the date and person decks get their "р." or "рр.".
const shown = (deck: Deck, item: DeckItem): DeckItem => {
  if (deck.kind === "date") return { ...item, front: dateLabel(item.front) };
  return deck.kind === "person" && item.extra ? { ...item, extra: yearsLabel(item.extra) } : item;
};

const locate = (deck: Deck): Located[] =>
  deck.topics.flatMap((topic, index) => topic.items.map((item) => ({ item: shown(deck, item), topic: index })));

// Distractors come from the same period first, then from the nearest ones: a wrong answer
// from the same century is what makes a date test worth taking.
const neighbours = (all: Located[], target: Located, random: Random): DeckItem[] =>
  shuffled(
    all.filter((entry) => entry.item.key !== target.item.key),
    random,
  )
    .sort((a, b) => Math.abs(a.topic - target.topic) - Math.abs(b.topic - target.topic))
    .map((entry) => entry.item);

const distinctBy = (items: DeckItem[], valueOf: (item: DeckItem) => string, taken: string, count: number): DeckItem[] =>
  items
    .reduce<DeckItem[]>((picked, item) => {
      const value = valueOf(item);
      if (value === taken || picked.some((other) => valueOf(other) === value)) return picked;
      return [...picked, item];
    }, [])
    .slice(0, count);

type Side = (item: DeckItem) => string;

const front: Side = (item) => item.front;
const back: Side = (item) => item.back;

const choice = (
  target: DeckItem,
  pool: DeckItem[],
  random: Random,
  prompt: string,
  answer: Side,
  explain: (item: DeckItem) => string,
  copy: DeckPracticeCopy,
): PracticeQuestion => {
  // A distractor that shares the asked side would be a second right answer: two works of one
  // author, two events of one year.
  const asked = answer === front ? back : front;
  const fair = pool.filter((item) => asked(item) !== asked(target));
  const wrong = distinctBy(fair, answer, answer(target), OPTION_COUNT - 1);
  const options = shuffled([target, ...wrong], random);
  const others = wrong.map(explain).join("; ");
  return {
    key: target.key,
    prompt,
    options: options.map((item) => escapeHtml(answer(item))),
    correct: [options.indexOf(target)],
    explanation: `<b>${copy.correctIs}</b> ${explain(target)}.${others ? ` ${copy.othersAre} ${others}.` : ""}`,
  };
};

const pair = (left: string, right: string) => `${escapeHtml(left)} — ${escapeHtml(right)}`;

const stressQuestion = (item: DeckItem, random: Random, copy: DeckPracticeCopy): PracticeQuestion | null => {
  const entry = parseStress(item.back);
  const [stressed] = entry.stressed;
  if (stressed === undefined || entry.stressed.length !== 1) return null;
  const vowels = vowelPositions(entry.word);
  if (vowels.length < 2) return null;
  const others = vowels
    .filter((index) => index !== stressed)
    .sort((a, b) => Math.abs(a - stressed) - Math.abs(b - stressed))
    .slice(0, STRESS_OPTION_COUNT - 1);
  const options = shuffled([stressed, ...others], random);
  const note = entry.note ? ` <small>${escapeHtml(entry.note)}</small>` : "";
  const hint = item.hint ? ` ${stressTextHtml(item.hint)}.` : "";
  return {
    key: item.key,
    prompt: `${copy.stressWhere}${note}`,
    options: options.map((index) => stressHtml(entry.word, index, "acc")),
    correct: [options.indexOf(stressed)],
    explanation: `<b>${copy.correctIs}</b> ${stressHtml(entry.word, stressed, "acc")}.${hint}`,
  };
};

export const deckQuestion = (
  deck: Deck,
  target: Located,
  all: Located[],
  random: Random,
  copy: DeckPracticeCopy,
): PracticeQuestion | null => {
  const { item } = target;
  if (deck.kind === "stress") return stressQuestion(item, random, copy);
  const pool = neighbours(all, target, random);
  const flip = random() < 0.5;
  if (deck.kind === "date") {
    const explain = (entry: DeckItem) => pair(entry.front, entry.back);
    return flip
      ? choice(item, pool, random, fill(copy.dateWhen, escapeHtml(item.back)), front, explain, copy)
      : choice(item, pool, random, fill(copy.dateWhat, escapeHtml(item.front)), back, explain, copy);
  }
  if (deck.kind === "person") {
    const explain = (entry: DeckItem) => pair(entry.front, entry.back);
    return flip
      ? choice(item, pool, random, fill(copy.personWhat, escapeHtml(item.front)), back, explain, copy)
      : choice(item, pool, random, fill(copy.personWho, escapeHtml(item.back)), front, explain, copy);
  }
  const explain = (entry: DeckItem) => `${escapeHtml(entry.front)}: ${escapeHtml(entry.back)}${deck.kind === "verb" && entry.extra ? ` (${escapeHtml(entry.extra)})` : ""}`;
  const which = (deck.kind === "verb" || deck.kind === "pair") && copy.ask ? copy.ask.which : copy.formulaWhich;
  const what = (deck.kind === "verb" || deck.kind === "pair") && copy.ask ? copy.ask.what : copy.formulaWhat;
  return flip
    ? choice(item, pool, random, fill(what, escapeHtml(item.back)), front, explain, copy)
    : choice(item, pool, random, fill(which, escapeHtml(item.front)), back, explain, copy);
};

export const deckQuiz = (
  deck: Deck,
  count: number,
  random: Random,
  copy: DeckPracticeCopy,
  only: ReadonlySet<string> | null = null,
): PracticeQuestion[] => {
  const all = locate(deck);
  const targets = shuffled(
    all.filter((entry) => only === null || only.has(entry.item.key)),
    random,
  );
  return targets
    .map((target) => deckQuestion(deck, target, all, random, copy))
    .filter((question): question is PracticeQuestion => question !== null)
    .slice(0, count);
};

const cardOf = (deck: Deck, item: DeckItem, topic: string, copy: DeckPracticeCopy): PracticeCard => {
  const hint = `${copy.ask?.card ?? copy.cardPrompt[deck.kind]} ${copy.cardHint}`;
  const base = { key: item.key, topic, kicker: escapeHtml(topic), hint };
  if (deck.kind === "person") {
    return { ...base, front: escapeHtml(item.back), back: escapeHtml(item.front), backSub: escapeHtml(item.extra ?? "") };
  }
  if (deck.kind === "stress") {
    const entry = parseStress(item.back);
    return {
      ...base,
      front: escapeHtml(entry.word),
      hint: entry.note ? `${escapeHtml(entry.note)} · ${hint}` : hint,
      back: stressedWordsHtml(entry, "mark", ` ${copy.both} `),
      backSub: item.hint ? stressTextHtml(item.hint) : "",
    };
  }
  const extras = [item.extra, deck.kind === "formula" && item.hint === copy.sheetHint ? copy.onSheet : undefined];
  return {
    ...base,
    front: escapeHtml(item.front),
    back: escapeHtml(item.back),
    backSub: extras.filter((part): part is string => Boolean(part)).map(escapeHtml).join(" · "),
  };
};

// The cards of a period start with exact years; those known only to the century come after them.
// The table keeps the plain timeline.
const cardOrder = (deck: Deck, items: DeckItem[]): DeckItem[] =>
  deck.kind === "date" ? [...items.filter((item) => hasYear(item.front)), ...items.filter((item) => !hasYear(item.front))] : items;

export const deckCards = (deck: Deck, copy: DeckPracticeCopy): PracticeCard[] =>
  deck.topics.flatMap((topic) => cardOrder(deck, topic.items).map((item) => cardOf(deck, shown(deck, item), topic.title, copy)));

// Rule 32 of the plan: every item twice before the exam, rounded up.
export const cardsPerDay = (items: number, daysLeft: number): number | null =>
  daysLeft > 0 ? Math.ceil((items * 2) / daysLeft) : null;

// The filters over a deck: the page's own short periods, or one per topic, where the parts of a
// long topic ("Іменники, частина 1", "Іменники, частина 2") are one filter.
export type DeckPeriod = { label: string; ids: string[]; titles: string[] };

export const deckPeriods = (deck: Deck, periods?: { label: string; topics: string[] }[]): DeckPeriod[] => {
  const named =
    periods ??
    deck.topics.reduce<{ label: string; topics: string[] }[]>((all, topic) => {
      const label = topic.title.replace(/, (частина|část|Teil|parte|partie|del|deel|część) \d+$/, "");
      const same = all.find((period) => period.label === label);
      return same
        ? all.map((period) => (period === same ? { ...period, topics: [...period.topics, topic.key] } : period))
        : [...all, { label, topics: [topic.key] }];
    }, []);
  return named.map(({ label, topics }) => ({
    label,
    ids: topics,
    titles: topics.map((key) => {
      const topic = deck.topics.find((entry) => entry.key === key);
      if (!topic) throw new Error(`deck ${deck.slug} has no topic "${key}"`);
      return topic.title;
    }),
  }));
};

export type DeckRow = { key: string; value: string; extra?: string };
export type DeckGroup = { id: string; title: string; range: string; rows: DeckRow[] };

const rowOf = (deck: Deck, item: DeckItem, copy: DeckPracticeCopy): DeckRow => {
  if (deck.kind === "stress") {
    const entry = parseStress(item.back);
    const note = entry.note ? ` <small>${escapeHtml(entry.note)}</small>` : "";
    return { key: `${stressedWordsHtml(entry, "mark", ` ${copy.both} `)}${note}`, value: item.hint ? stressTextHtml(item.hint) : "" };
  }
  const sheet = deck.kind === "formula" && item.hint === copy.sheetHint ? copy.onSheet : undefined;
  const extra = [item.extra, sheet].filter((part): part is string => Boolean(part)).join(" · ");
  return { key: escapeHtml(item.front), value: escapeHtml(item.back), ...(extra ? { extra } : {}) };
};

// The whole deck as the table Google indexes and a student prints.
export const deckGroups = (deck: Deck, copy: DeckPracticeCopy): DeckGroup[] =>
  deck.topics.map((topic) => ({
    id: topic.key,
    title: topic.title,
    range: deck.kind === "date" || deck.kind === "person" ? dateLabel(topic.range) : topic.range,
    rows: topic.items.map((item) => rowOf(deck, shown(deck, item), copy)),
  }));

export const pluralUk = (count: number, words: { one: string; few: string; many: string }): string => {
  const rule = new Intl.PluralRules("uk").select(count);
  return rule === "one" ? words.one : rule === "few" ? words.few : words.many;
};
