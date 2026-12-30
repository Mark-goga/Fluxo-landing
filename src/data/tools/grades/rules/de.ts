// Germany. Points and grades: KMK, Vereinbarung zur Gestaltung der gymnasialen Oberstufe (06.06.2024),
// 9.2 and Anlage 1. Class 10: Standardsicherung NRW, ZP10 (a 4 from about 45 %, linear above, a 5 from
// about 18 %). Vocational exams: Richtlinie des BIBB-Hauptausschusses, BAnz AT 07.11.2025 S3, § 24.
import type { CalcTask, Scale } from "@site/lib/tools/grades/average";
import type { ScoreStep } from "@site/lib/tools/grades/score";
import type { GradeRules } from "./types";

const marks: Scale = {
  better: "lower",
  min: 1,
  max: 6,
  keys: [1, 2, 3, 4, 5, 6],
  tendencies: [{ plus: 0.3, minus: 0.3 }, { plus: 0.25, minus: 0.25 }, { plus: 0.5, minus: 0.5 }, { plus: 0, minus: 0 }],
  typedStep: 0.1,
};

const points: Scale = {
  better: "higher",
  min: 0,
  max: 15,
  keys: [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
  tendencies: [],
};

const PERCENT = [95, 90, 85, 80, 75, 70, 65, 60, 55, 50, 45, 40, 33, 27, 20, 0];

const markOfPoints = (value: number): string =>
  value === 0 ? "6" : `${1 + Math.floor((15 - value) / 3)}${["+", "", "\u2212"][(15 - value) % 3]}`;

const pointScale = PERCENT.map((percent, index) => ({ points: 15 - index, grade: markOfPoints(15 - index), percent }));

const steps = (...from: [number, number, number, number, number]): ScoreStep[] =>
  [...from, 0].map((value, index) => ({ grade: String(index + 1), from: value }));

const subject: CalcTask = {
  id: "subject",
  scale: marks,
  groups: ["written", "oral"],
  shares: [[1, 1], [2, 1], [3, 2], [2, 3]],
  weights: [0.5, 1, 2, 3],
  rounds: "worse",
  goals: [1, 2, 3, 4, 5],
  sample: [
    [{ value: 3, weight: 1 }, { value: 2, mark: "-", weight: 1 }],
    [{ value: 3, mark: "+", weight: 1 }],
  ],
};

const report: CalcTask = {
  id: "report",
  scale: { ...marks, tendencies: [] },
  groups: ["subjects"],
  shares: [[1]],
  weights: [1, 2],
  rounds: null,
  goals: [],
  sample: [[2, 3, 2, 1, 3, 2, 4, 2].map((value) => ({ value, weight: 1 }))],
};

const course: CalcTask = {
  id: "course",
  scale: points,
  groups: ["exams", "other"],
  shares: [[1, 1], [1, 2], [2, 1]],
  weights: [0.5, 1, 2, 3],
  rounds: "better",
  goals: [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
  sample: [[{ value: 9, weight: 1 }], [{ value: 11, weight: 1 }]],
  verdict: (average) => ({ key: "mark", values: { mark: markOfPoints(Math.min(15, Math.round(average))) } }),
};

export const de = {
  locale: "de-DE",
  tasks: [subject, report, course],
  points: {
    rows: pointScale,
    decimal: (value: number) => (value === 0 ? 6 : (17 - value) / 3),
  },
  scoreKeys: [
    { kind: "steps", id: "abitur", steps: pointScale.map(({ grade, percent }) => ({ grade, from: percent })) },
    { kind: "steps", id: "class10", steps: steps(87, 73, 59, 45, 18) },
    { kind: "steps", id: "ihk", steps: steps(92, 81, 67, 50, 30) },
  ],
  ownKey: { grades: ["1", "2", "3", "4", "5", "6"], from: [87, 73, 59, 45, 18] },
} satisfies GradeRules;
