// The changing parts of the calculator as HTML. The page draws them at build time from the example
// and the browser redraws them on every tap, so the two never differ.
import { escapeHtml } from "../html";
import { isBorderline, canMark, neededGrade, outcomes, type CalcTask, type Grade } from "./average";
import type { AverageCopy } from "./copy";
import { averageLabel, fill, gradeLabel, numberLabel, plural } from "./format";
import { gradesOf, readingOf, type TaskState } from "./state";

export type ViewContext = { task: CalcTask; state: TaskState; copy: AverageCopy; locale: string };
const NOTICE = { need: "", safe: " tl-notice--ok", impossible: " tl-notice--bad" } as const;

export type Picked = { group: number; at: number } | null;

const text = (template: string, values: Record<string, string>) => escapeHtml(fill(template, values));
const weightLabel = (weight: number, locale: string) => `×${numberLabel(weight, locale)}`;

const chip = ({ copy, locale }: ViewContext, grade: Grade, group: number, at: number, picked: Picked): string => {
  const label = gradeLabel(grade, locale);
  const pressed = picked?.group === group && picked.at === at;
  const weight = grade.weight === 1 ? "" : `<small>${weightLabel(grade.weight, locale)}</small>`;
  return `<li><button type="button" class="tl-chip gc-chip tl-num" data-gc-chip="${group}:${at}" aria-pressed="${pressed}" aria-label="${text(copy.chipLabel, { grade: label, weight: numberLabel(grade.weight, locale) })}">${label}${weight}</button></li>`;
};

export const chipsHtml = (context: ViewContext, group: number, picked: Picked): string => {
  const grades = gradesOf(context.task, context.state)[group] ?? [];
  if (grades.length === 0) return `<li class="gc-empty">${escapeHtml(context.copy.tasks[context.task.id].empty)}</li>`;
  return grades.map((grade, at) => chip(context, grade, group, at, picked)).join("");
};

const choice = (attributes: string, label: string, pressed: boolean) =>
  `<button type="button" class="tl-chip" ${attributes} aria-pressed="${pressed}">${escapeHtml(label)}</button>`;

export const editorHtml = ({ task, state, copy, locale }: ViewContext, group: number, picked: Picked): string => {
  const grade = picked?.group === group ? gradesOf(task, state)[group]?.[picked.at] : undefined;
  if (!grade) return "";
  const { scale } = task;
  const marks = canMark(scale, grade.value, "+")
    ? `<div class="tl-chips" role="group" aria-label="${escapeHtml(copy.tendencyLabel)}">${[
        canMark(scale, grade.value, "-") ? choice('data-gc-mark="-"', copy.minus, grade.mark === "-") : "",
        choice('data-gc-mark=""', copy.plain, !grade.mark),
        choice('data-gc-mark="+"', copy.plus, grade.mark === "+"),
      ].join("")}</div>`
    : "";
  const weights = `<div class="tl-chips" role="group" aria-label="${escapeHtml(copy.weightLabel)}"><span>${escapeHtml(copy.weightLabel)}</span>${task.weights
    .map((weight) => choice(`data-gc-weight="${weight}"`, weightLabel(weight, locale), grade.weight === weight))
    .join("")}</div>`;
  return `<div class="gc-editor"><b>${text(copy.editorLabel, { grade: gradeLabel(grade, locale) })}</b>${marks}${weights}<button type="button" class="tl-btn tl-btn--quiet tl-btn--sm" data-gc-remove>${escapeHtml(copy.remove)}</button></div>`;
};

export const sharePercents = (shares: readonly number[]): number[] => {
  const total = shares.reduce((sum, share) => sum + share, 0);
  return shares.map((share) => Math.round((share / total) * 100));
};

export const resultHtml = ({ task, state, copy, locale }: ViewContext): string => {
  const words = copy.tasks[task.id];
  const reading = readingOf(task, state);
  const badge = state.grades === null ? `<span class="tl-tag gc-badge">${escapeHtml(copy.sampleBadge)}</span>` : "";
  if (!reading) {
    return `<div class="gc-figures"><p class="gc-figure"><span>${escapeHtml(words.average)}</span><b class="tl-num">–</b></p></div><p class="gc-note">${escapeHtml(words.empty)}</p>`;
  }
  const shownAverage = averageLabel(reading.average, locale);
  const final =
    task.rounds === null || !words.final
      ? ""
      : `<p class="gc-figure gc-figure--final"><span>${escapeHtml(words.final)}</span><b class="tl-num">${numberLabel(reading.final, locale)}</b></p>`;
  const verdict = task.verdict?.(task.rounds === null ? reading.average : reading.final, gradesOf(task, state).flat());
  const lines = [
    verdict && words.verdicts?.[verdict.key] ? text(words.verdicts[verdict.key], { average: shownAverage, ...verdict.values }) : "",
    words.words?.[String(reading.final)] ? escapeHtml(words.words[String(reading.final)]) : "",
    isBorderline(task, reading.average) && words.borderline ? escapeHtml(words.borderline) : "",
    escapeHtml(plural(words.counted, reading.count, locale)),
  ].filter(Boolean);
  return `${badge}<div class="gc-figures"><p class="gc-figure"><span>${escapeHtml(words.average)}</span><b class="tl-num">${shownAverage}</b></p>${final}</div><p class="gc-note">${lines.join(" ")}</p>`;
};

// The result again, small, at the bottom edge of a phone while the grades are being tapped in.
export const peekHtml = ({ task, state, copy, locale }: ViewContext): string => {
  const reading = readingOf(task, state);
  const words = copy.tasks[task.id];
  const figure = (label: string, value: string) => `<span>${escapeHtml(label)} <b class="tl-num">${value}</b></span>`;
  if (!reading) return figure(words.average, "–");
  const final = task.rounds === null || !words.final ? "" : figure(words.final, numberLabel(reading.final, locale));
  return `${figure(words.average, averageLabel(reading.average, locale))}${final}`;
};

export const answerHtml = ({ task, state, copy, locale }: ViewContext): string => {
  const reading = readingOf(task, state);
  const words = copy.tasks[task.id];
  if (!reading || !words.answer) return "";
  const grades = gradesOf(task, state);
  const need = neededGrade(task, grades, reading.settings, reading.next);
  const sentence = text(words.answer[need.kind], {
    grade: gradeLabel(need.grade, locale),
    goal: numberLabel(reading.next.goal, locale),
    average: need.kind === "impossible" ? averageLabel(need.average, locale) : "",
  });
  const cells = outcomes(task, grades, reading.settings, reading.next)
    .map(({ grade, average, final, reached }) => {
      const result = task.rounds === null ? averageLabel(average, locale) : numberLabel(final, locale);
      const small = task.rounds === null ? "" : `<small>${averageLabel(average, locale)}</small>`;
      return `<li class="tl-option gc-outcome${reached ? " is-right" : ""}"><span class="gc-outcome-grade">${gradeLabel(grade, locale)}</span><b class="tl-num">${result}</b>${small}${reached ? `<span class="gc-sr">${escapeHtml(copy.outcomeReached)}</span>` : ""}</li>`;
    })
    .join("");
  return `<p class="tl-notice${NOTICE[need.kind]} gc-answer">${sentence}</p><p class="gc-outcomes-title">${escapeHtml(copy.outcomesTitle)}</p><ul class="gc-outcomes" role="list">${cells}</ul>`;
};
