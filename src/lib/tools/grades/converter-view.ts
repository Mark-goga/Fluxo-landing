import type { GradeRules } from "@site/data/tools/grades/rules/types";
import { escapeHtml } from "../html";
import type { ScoreCopy } from "./copy";
import { fill, numberLabel, parseNumber, plural } from "./format";
import { areStepsSound, percentOf, scoreGrade, scoreRows, type ScoreKey } from "./score";

export const OWN = "own";

export type ConverterState = { tab: string; points: string; percent: string; got: string; max: string; key: string; own: string[] | null };
export type ConverterContext = { rules: GradeRules; copy: ScoreCopy; state: ConverterState };

const text = (template: string, values: Record<string, string>) => escapeHtml(fill(template, values));

const markOf = (rules: GradeRules, points: number): string => {
  const rows = rules.points?.rows ?? [];
  return rows.find((row) => row.points === Math.min(rows[0].points, Math.round(points)))?.grade ?? "";
};

export const ownKeyOf = (rules: GradeRules, own: readonly string[] | null): ScoreKey | null => {
  if (!own || !rules.ownKey) return null;
  const from = own.map((value) => parseNumber(value) ?? Number.NaN);
  if (from.length !== rules.ownKey.from.length || !areStepsSound(from)) return null;
  return { kind: "steps", id: OWN, steps: rules.ownKey.grades.map((grade, index) => ({ grade, from: from[index] ?? 0 })) };
};

export const keysOf = (rules: GradeRules, own: readonly string[] | null): ScoreKey[] => {
  const mine = ownKeyOf(rules, own);
  return [...(mine ? [mine] : []), ...(rules.scoreKeys ?? [])];
};

const problem = (message: string) => `<p class="tl-error">${escapeHtml(message)}</p>`;

export const pointsHtml = ({ rules, copy, state }: ConverterContext): string => {
  const words = copy.points;
  if (!rules.points || !words) return "";
  const top = rules.points.rows[0].points;
  const points = parseNumber(state.points);
  if (points === null || points > top) return problem(words.invalid);
  const row = rules.points.rows.find((candidate) => candidate.points === points);
  const decimal = new Intl.NumberFormat(rules.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rules.points.decimal(points));
  const mark = markOf(rules, points);
  const lines = [
    text(copy.gradeOf[mark.charAt(0)] ?? "", { points: numberLabel(points, rules.locale) }),
    row ? text(words.percent, { percent: String(row.percent) }) : "",
  ].filter(Boolean);
  return `<div class="gc-figures"><p class="gc-figure gc-figure--final"><span>${escapeHtml(copy.rowsGrade)}</span><b class="tl-num">${mark}</b></p><p class="gc-figure"><span>${escapeHtml(words.decimal)}</span><b class="tl-num">${decimal}</b></p></div><p class="gc-note">${lines.join(" ")}</p>`;
};

type Score = { points: number; max: number; unit: "percent" | "points" };

export const scoreOf = ({ state }: ConverterContext, tab: string): Score | "invalid" | "tooMany" => {
  const max = tab === "percent" ? 100 : parseNumber(state.max);
  const points = parseNumber(tab === "percent" ? state.percent : state.got);
  if (points === null || max === null || max <= 0) return "invalid";
  if (points > max) return "tooMany";
  return { points, max, unit: tab === "percent" ? "percent" : "points" };
};

const stepOf = ({ unit }: Score) => (unit === "percent" ? 1 : 0.5);

const cardHtml = ({ rules, copy }: ConverterContext, key: ScoreKey, score: Score): string => {
  const { grade, next } = scoreGrade(key, score.points, score.max, stepOf(score));
  const missing = next ? numberLabel(next.points - score.points, rules.locale) : "";
  const amount = score.unit === "percent" ? `${missing} %` : plural(copy.pointCount, next?.points === undefined ? 0 : next.points - score.points, rules.locale);
  const further = next ? text(copy.next, { missing: amount, grade: next.grade }) : escapeHtml(copy.best);
  const words = copy.keys[key.id];
  return `<li class="gc-card"><span class="gc-card-name">${escapeHtml(words.name)}</span><b class="tl-num">${grade}</b><span class="gc-card-next">${further}</span><small>${escapeHtml(words.note)}</small></li>`;
};

export const scoreHtml = (context: ConverterContext, tab: string): string => {
  const { rules, copy, state } = context;
  const score = scoreOf(context, tab);
  if (score === "invalid") return problem(copy.invalid);
  if (score === "tooMany") return problem(copy.tooMany);
  const share = score.unit === "points" ? `<p class="gc-share-line">${text(copy.test.percent, { percent: numberLabel(percentOf(score.points, score.max), rules.locale, 1) })}</p>` : "";
  return `${share}<ul class="gc-cards" role="list">${keysOf(rules, state.own).map((key) => cardHtml(context, key, score)).join("")}</ul>`;
};

export const rowsHtml = (context: ConverterContext): string => {
  const { rules, copy, state } = context;
  const max = parseNumber(state.max);
  const keys = keysOf(rules, state.own);
  const key = keys.find((candidate) => candidate.id === state.key) ?? keys[0];
  if (!key || max === null || max <= 0) return "";
  const got = parseNumber(state.got);
  const current = got !== null && got <= max ? scoreGrade(key, got, max).grade : null;
  const rows = scoreRows(key, max)
    .map(({ grade, points }) => `<li class="tl-option gc-limit${grade === current ? " is-picked" : ""}"><b class="tl-num">${grade}</b><span>${text(copy.rowsTitlePercent, { n: numberLabel(points, rules.locale) })}</span></li>`)
    .join("");
  return `<p class="gc-outcomes-title">${text(copy.rowsTitle, { max: numberLabel(max, rules.locale) })}</p><ul class="gc-limits" role="list">${rows}</ul>`;
};
