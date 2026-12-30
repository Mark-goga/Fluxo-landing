// A test's points or percent → its grade. A key is either steps (from 87 % it is a 1) or a line
// through the pass mark (the Dutch 1–10). Points are compared as points, never as rounded percent.
export type ScoreStep = { grade: string; from: number };
export type StepsKey = { kind: "steps"; id: string; steps: readonly ScoreStep[] };
export type LinearKey = { kind: "linear"; id: string; worst: number; best: number; pass: number; passAt: number; rows: readonly number[] };
export type ScoreKey = StepsKey | LinearKey;
export type ScoreRow = { grade: string; from: number; points: number };
export type ScoreGrade = { grade: string; next: ScoreRow | null };

const PRECISION = 1e6;
const clean = (value: number) => Math.round(value * PRECISION) / PRECISION;
const ceilTo = (value: number, step: number) => clean(Math.ceil(clean(value / step)) * step);
const oneDecimal = (value: number) => clean(value).toFixed(1);

export const percentOf = (points: number, max: number): number => clean((points / max) * 100);

const linearGrade = (key: LinearKey, percent: number): number =>
  percent <= key.passAt
    ? key.worst + ((key.pass - key.worst) * percent) / key.passAt
    : key.pass + ((key.best - key.pass) * (percent - key.passAt)) / (100 - key.passAt);

const linearPercent = (key: LinearKey, grade: number): number =>
  clean(
    grade <= key.pass
      ? ((grade - key.worst) / (key.pass - key.worst)) * key.passAt
      : key.passAt + ((grade - key.pass) / (key.best - key.pass)) * (100 - key.passAt),
  );

// The lowest score of every grade, best grade first. `pointStep` is the smallest part of a point a test gives.
export const scoreRows = (key: ScoreKey, max: number, pointStep = 0.5): ScoreRow[] => {
  const rows =
    key.kind === "steps" ? key.steps : key.rows.map((grade) => ({ grade: Number.isInteger(grade) ? String(grade) : oneDecimal(grade), from: linearPercent(key, grade) }));
  return rows.map(({ grade, from }) => ({ grade, from, points: ceilTo((from * max) / 100, pointStep) }));
};

export const scoreGrade = (key: ScoreKey, points: number, max: number, pointStep = 0.5): ScoreGrade => {
  const rows = scoreRows(key, max, pointStep);
  const reached = rows.findIndex(({ from }) => clean(points * 100) >= clean(from * max));
  const at = reached === -1 ? rows.length - 1 : reached;
  const grade = key.kind === "steps" ? rows[at].grade : oneDecimal(linearGrade(key, percentOf(points, max)));
  return { grade, next: at > 0 ? rows[at - 1] : null };
};

// Thresholds typed by a visitor: every better grade has to ask for more.
export const areStepsSound = (from: readonly number[]): boolean =>
  from.every((value, index) => Number.isFinite(value) && value > 0 && value <= 100 && (index === 0 || value < from[index - 1]));
