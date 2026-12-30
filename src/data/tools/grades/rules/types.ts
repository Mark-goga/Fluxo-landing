import type { CalcTask } from "@site/lib/tools/grades/average";
import type { ScoreKey } from "@site/lib/tools/grades/score";

export type PointRow = { points: number; grade: string; percent: number };

// Everything a country's calculators count with. The words are in src/i18n/<code>/.
export type GradeRules = {
  locale: string;
  tasks: readonly CalcTask[];
  // Points of the upper school → grade, best first; `decimal` turns any number of points into a grade.
  points?: { rows: readonly PointRow[]; decimal: (points: number) => number };
  scoreKeys?: readonly ScoreKey[];
  // The key a visitor fills with their own school's limits: the lowest percent of every grade but the last.
  ownKey?: { grades: readonly string[]; from: readonly number[] };
};
