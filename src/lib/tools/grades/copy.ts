import type { Need } from "./average";

// "1 Punkt", "2 Punkte": the forms of a language's plural rules, {n} is the number.
export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

export type TaskCopy = {
  tab: string;
  groups: readonly { title: string; hint: string }[];
  empty: string;
  average: string;
  final?: string;
  // Words of the final grades ("gut"), by grade.
  words?: Record<string, string>;
  counted: Plural;
  borderline?: string;
  verdicts?: Record<string, string>;
  answer?: Record<Need["kind"], string>;
  sharesLabel?: string;
  shareRange?: string;
  settings?: string;
  half?: { label: string; worse: string; better: string };
  goalTitle?: string;
  onward: string;
};

export type AverageCopy = {
  tabsLabel: string;
  sampleBadge: string;
  keysLabel: string;
  typedLabel: string;
  typedPlaceholder: string;
  typedAdd: string;
  typedInvalid: string;
  chipLabel: string;
  editorLabel: string;
  plus: string;
  plain: string;
  minus: string;
  weightLabel: string;
  remove: string;
  tendencyLabel: string;
  tendencyNone: string;
  clear: string;
  print: string;
  printedFrom: string;
  goalLabel: string;
  nextGroupLabel: string;
  nextWeightLabel: string;
  outcomesTitle: string;
  outcomeReached: string;
  onwardCta: string;
  savedNote: string;
  tasks: Record<string, TaskCopy>;
};

export type ScoreCopy = {
  tabsLabel: string;
  tabs: { points?: string; percent: string; test: string };
  points?: { title: string; label: string; placeholder: string; invalid: string; decimal: string; percent: string; gridLabel: string };
  percent: { title: string; label: string; placeholder: string };
  test: { title: string; got: string; max: string; percent: string };
  invalid: string;
  tooMany: string;
  keys: Record<string, { name: string; note: string }>;
  gradeOf: Record<string, string>;
  next: string;
  best: string;
  ownTitle: string;
  ownText: string;
  ownFrom: string;
  ownInvalid: string;
  rowsTitle: string;
  rowsTitlePercent: string;
  rowsGrade: string;
  pointCount: Plural;
  onward: string;
  onwardCta: string;
};
