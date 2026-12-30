// The grade average behind every calculator page: groups of weighted grades (written, oral) with
// their shares, the final grade the average becomes, and the grade the next test has to bring.
// A country is only data (src/data/tools/grades/rules/): its scale, shares and rounding.
export type Better = "lower" | "higher";
export type Mark = "+" | "-";
export type Grade = { value: number; mark?: Mark; weight: number };
export type Tendency = { plus: number; minus: number };
export type HalfTo = "worse" | "better";

export type Scale = {
  better: Better;
  min: number;
  max: number;
  // The grades with a button of their own, in the order the buttons stand.
  keys: readonly number[];
  // What a plus and a minus are worth; the first one is the default. Empty: grades have no marks.
  tendencies: readonly Tendency[];
  // The step of a grade typed by hand (0.1 for 7.4); without it a grade comes from the buttons only.
  typedStep?: number;
};

export type Verdict = { key: string; values?: Record<string, string> };

export type CalcTask = {
  id: string;
  scale: Scale;
  groups: readonly string[];
  // The shares of the groups as a ratio (2 : 1); the first set is the default.
  shares: readonly (readonly number[])[];
  weights: readonly number[];
  // Whether the average becomes a whole grade, and where exactly half goes unless the visitor says otherwise.
  rounds: HalfTo | null;
  // The final grades a visitor can aim for, best first. Empty: the task asks for no goal.
  goals: readonly number[];
  sample: readonly (readonly Grade[])[];
  verdict?: (average: number, grades: readonly Grade[]) => Verdict | null;
};

export type Settings = { shares: readonly number[]; tendency: number; halfTo: HalfTo };
export type NextTest = { group: number; weight: number; goal: number };
export type Outcome = { grade: Grade; average: number; final: number; reached: boolean };
export type Need =
  | { kind: "need"; grade: Grade }
  | { kind: "safe"; grade: Grade }
  | { kind: "impossible"; grade: Grade; average: number };

const PRECISION = 1e6;
const clean = (value: number) => Math.round(value * PRECISION) / PRECISION;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

const worst = (scale: Scale) => (scale.better === "lower" ? scale.max : scale.min);
const best = (scale: Scale) => (scale.better === "lower" ? scale.min : scale.max);
const atLeastAsGood = (scale: Scale, value: number, goal: number) => (scale.better === "lower" ? value <= goal : value >= goal);

export const canMark = (scale: Scale, value: number, mark: Mark): boolean =>
  scale.tendencies.length > 0 && Number.isInteger(value) && !(mark === "-" && value === worst(scale));

export const gradeNumber = (grade: Grade, scale: Scale, tendency: number): number => {
  const step = scale.tendencies[tendency];
  if (!grade.mark || !step) return grade.value;
  const better = scale.better === "lower" ? -1 : 1;
  return clean(grade.mark === "+" ? grade.value + better * step.plus : grade.value - better * step.minus);
};

const groupMean = (grades: readonly Grade[], scale: Scale, tendency: number): number | null => {
  const weight = sum(grades.map((grade) => grade.weight));
  return weight > 0 ? sum(grades.map((grade) => gradeNumber(grade, scale, tendency) * grade.weight)) / weight : null;
};

// A group without grades (no oral grade yet) leaves its share to the others.
export const average = (task: CalcTask, groups: readonly (readonly Grade[])[], settings: Settings): number | null => {
  const counted = groups.flatMap((grades, index) => {
    const mean = groupMean(grades, task.scale, settings.tendency);
    const share = settings.shares[index] ?? 0;
    return mean === null || share <= 0 ? [] : [{ mean, share }];
  });
  const share = sum(counted.map((group) => group.share));
  return share > 0 ? clean(sum(counted.map((group) => group.mean * group.share)) / share) : null;
};

export const finalGrade = (task: CalcTask, value: number, halfTo: HalfTo): number => {
  if (task.rounds === null) return value;
  const halfUp = (halfTo === "better") === (task.scale.better === "higher");
  const rounded = halfUp ? Math.floor(clean(value + 0.5)) : Math.ceil(clean(value - 0.5));
  return clamp(rounded, task.scale.min, task.scale.max);
};

// Within a tenth of the half the rounding decides nothing: the teacher does.
export const isBorderline = (task: CalcTask, value: number): boolean => {
  if (task.rounds === null) return false;
  const half = Math.floor(value) + 0.5;
  return half > task.scale.min && half < task.scale.max && clean(Math.abs(value - half)) <= 0.1;
};

// Until the visitor picks a goal it is one step better than the grade so far.
export const suggestedGoal = (task: CalcTask, final: number): number =>
  task.goals.findLast((goal) => goal !== final && atLeastAsGood(task.scale, goal, final)) ?? task.goals[0];

const withGrade = (groups: readonly (readonly Grade[])[], index: number, grade: Grade) =>
  groups.map((grades, at) => (at === index ? [...grades, grade] : grades));

const bestFirst = (scale: Scale, tendency: number) => (a: Grade, b: Grade) => {
  const difference = gradeNumber(a, scale, tendency) - gradeNumber(b, scale, tendency);
  return scale.better === "lower" ? difference : -difference;
};

// Every grade the next test can bring, from the best to the worst.
export const possibleGrades = (scale: Scale, tendency: number, weight: number): Grade[] => {
  const { typedStep } = scale;
  const plain =
    scale.keys.length > 0
      ? scale.keys
      : Array.from({ length: Math.round((scale.max - scale.min) / (typedStep ?? 1)) + 1 }, (_, index) => clean(scale.min + index * (typedStep ?? 1)));
  return plain
    .flatMap((value): Grade[] => [
      { value, weight },
      ...(["+", "-"] as const).filter((mark) => canMark(scale, value, mark)).map((mark) => ({ value, mark, weight })),
    ])
    .sort(bestFirst(scale, tendency));
};

const outcomeOf = (task: CalcTask, groups: readonly (readonly Grade[])[], settings: Settings, next: NextTest, grade: Grade): Outcome => {
  const value = average(task, withGrade(groups, next.group, grade), settings) ?? gradeNumber(grade, task.scale, settings.tendency);
  const final = finalGrade(task, value, settings.halfTo);
  return { grade, average: value, final, reached: atLeastAsGood(task.scale, final, next.goal) };
};

export const outcomes = (task: CalcTask, groups: readonly (readonly Grade[])[], settings: Settings, next: NextTest): Outcome[] => {
  const { scale } = task;
  const shown = scale.keys.length > 0 ? scale.keys : Array.from({ length: Math.floor(scale.max - scale.min) + 1 }, (_, index) => scale.min + index);
  return shown
    .map((value): Grade => ({ value, weight: next.weight }))
    .sort(bestFirst(scale, settings.tendency))
    .map((grade) => outcomeOf(task, groups, settings, next, grade));
};

export const neededGrade = (task: CalcTask, groups: readonly (readonly Grade[])[], settings: Settings, next: NextTest): Need => {
  const all = possibleGrades(task.scale, settings.tendency, next.weight).map((grade) => outcomeOf(task, groups, settings, next, grade));
  const plainBest = all.find(({ grade }) => grade.value === best(task.scale) && !grade.mark) ?? all[0];
  const enough = all.findLast((outcome) => outcome.reached);
  if (!enough) return { kind: "impossible", grade: plainBest.grade, average: plainBest.average };
  return { kind: enough === all.at(-1) ? "safe" : "need", grade: enough.grade };
};

const GRADE = /^(\d{1,2}(?:[.,]\d{1,2})?)\s*([+\-–−])?$/u;

export const parseGrade = (text: string, scale: Scale, weight = 1): Grade | null => {
  const match = GRADE.exec(text.trim());
  if (!match) return null;
  const value = Number(match[1].replace(",", "."));
  const mark: Mark | undefined = match[2] ? (match[2] === "+" ? "+" : "-") : undefined;
  if (value < scale.min || value > scale.max) return null;
  if (!Number.isInteger(value) && scale.typedStep === undefined) return null;
  if (mark && !canMark(scale, value, mark)) return null;
  return { value, ...(mark ? { mark } : {}), weight };
};
