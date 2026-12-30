import { de } from "./de";
import type { GradeRules } from "./types";

export const gradeRules = { de } satisfies Record<string, GradeRules>;

export type RulesId = keyof typeof gradeRules;

export const isRulesId = (id: string | undefined): id is RulesId => id !== undefined && id in gradeRules;
