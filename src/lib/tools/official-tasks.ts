// Official NMT tasks for the test player. There is no explanation of our own: after an answer the
// player shows УЦОЯО's key and, where the report has it, how the participants answered — the
// most common wrong option is often the lesson.
import type { OfficialTask, OfficialTest } from "@site/data/nmt-official/schema";
import { plainText, richLinesHtml } from "@site/data/nmt-official/rich-text";
import { escapeHtml } from "./html";
import { choiceHtml, mediaHtml } from "./media";
import type { PlayableQuestion } from "./quiz-player";

export type OfficialCopy = {
  rightAnswer: string;
  share: string;
  commonMistake: string;
  fullScore: string;
  noStats: string;
  // "Текст до завдань {range}": the shared text above a task.
  context: string;
  // The hint for biology's three columns, in place of the matching one.
  groups?: string;
};

const percent = (value: number) => `${String(value).replace(".", ",")} %`;
const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? "");

export const lettersOf = (task: OfficialTask): string[] => task.options.map((option) => option.label);

export const answerText = (task: OfficialTask): string => {
  const letters = lettersOf(task);
  if (task.kind === "open") {
    const answer = task.answer ?? [];
    return answer.length > 1 ? answer.map((part, index) => `${index + 1}) ${part}`).join("; ") : (answer[0] ?? "");
  }
  if (task.kind === "match") return task.key.map((option, row) => `${task.rows[row]?.label ?? row + 1} — ${letters[option] ?? ""}`).join(", ");
  if (task.kind === "order") return task.key.map((option) => letters[option] ?? "").join(" → ");
  if (task.kind === "three") return [...task.key].sort((a, b) => a - b).map((option) => letters[option] ?? "").join(", ");
  if (task.kind === "groups") return task.key.map((option) => letters[option] ?? "").join("");
  return letters[task.key[0] ?? -1] ?? "";
};

// "Правильно відповіли 47 %; найчастіша помилка — В (28,6 %)" from the report's numbers.
export const statsText = (task: OfficialTask, copy: OfficialCopy): string => {
  const stats = task.stats;
  if (!stats) return copy.noStats;
  const letters = lettersOf(task);
  if (task.kind === "single" && stats.picks?.length) {
    const right = task.key[0] ?? -1;
    const share = fill(copy.share, { value: percent(stats.picks[right] ?? 0) });
    const wrong = stats.picks
      .map((value, index) => ({ value, index }))
      .filter(({ index }) => index !== right)
      .sort((a, b) => b.value - a.value)[0];
    return wrong ? `${share} ${fill(copy.commonMistake, { letter: letters[wrong.index] ?? "", value: percent(wrong.value) })}` : share;
  }
  const full = stats.scores?.at(-1);
  return full === undefined ? copy.noStats : fill(copy.fullScore, { value: percent(full) });
};

// The tasks a shared text serves, as "17–22".
const rangeOf = (numbers: number[]) => {
  const first = Math.min(...numbers);
  const last = Math.max(...numbers);
  return first === last ? String(first) : `${first}–${last}`;
};

// A shared text is text, with its pictures; a text that could not be read as text is its scan.
const passageHtml = (passage: OfficialTest["passages"][number], mathHtml: RichRender) =>
  [
    plainText(passage.text).trim() ? `<div class="qp-passage">${mathHtml(richLinesHtml(passage.text))}</div>` : "",
    passage.media.length ? `<div class="qp-media-list">${passage.media.map((media) => mediaHtml(media)).join("")}</div>` : "",
    passage.scan?.length ? `<div class="qp-media-list">${passage.scan.map((media) => mediaHtml(media, "scan")).join("")}</div>` : "",
  ].join("");

// A task that is only a gap in the text has nothing of its own to read.
const onlyGap = (task: OfficialTask) => (task.scan ? task.scan.length === 0 : !plainText(task.prompt).trim());

const contextOf = (task: OfficialTask, test: Pick<OfficialTest, "passages" | "tasks">, copy: OfficialCopy, mathHtml: RichRender): PlayableQuestion["context"] => {
  const passage = task.passage === undefined ? undefined : test.passages[task.passage];
  if (!passage) return undefined;
  const served = test.tasks.filter((other) => other.passage === task.passage).map((other) => other.number);
  return {
    title: escapeHtml(fill(copy.context, { range: rangeOf(served) })),
    html: passageHtml(passage, mathHtml),
    // Open on the first task of the text and on a task that is only a gap in it.
    open: onlyGap(task) || served[0] === task.number,
  };
};

// A task's rich text as the page shows it. Pages built on the server draw formulas with KaTeX
// (math.ts) and pass that in; a script in the browser keeps the text as it is (history has no
// formulas), so KaTeX never goes into a page's script.
export type RichRender = (rich: string) => string;
const asIs: RichRender = (rich) => rich;

// Biology's three columns as text: the column's question and its own options 1–3 under it. An
// option that is only its number names a mark on the task's picture.
export const groupHtml = (task: OfficialTask, row: number, mathHtml: RichRender = asIs): string => {
  const options = task.groups?.[row] ?? [];
  const items = options.map((option) => `<span class="of-group-option"><b>${option.label}</b> ${option.text ? mathHtml(option.text) : option.onImage ? "на рисунку" : ""}</span>`).join("");
  return `<span class="of-group-question">${mathHtml(task.rows[row]?.text ?? "")}</span><span class="of-group-options">${items}</span>`;
};

// `source` names the test in the prompt when tasks of several years are mixed in one set.
export const officialQuestion = (task: OfficialTask, test: Pick<OfficialTest, "slug" | "passages" | "tasks">, copy: OfficialCopy, source?: string, mathHtml: RichRender = asIs): PlayableQuestion => {
  const choice = (item: OfficialTask["options"][number]) => choiceHtml({ ...(item.text ? { text: mathHtml(item.text) } : {}), ...(item.media ? { media: item.media } : {}) });
  const scanned = task.scan !== undefined;
  const context = contextOf(task, test, copy, mathHtml);
  const stats = task.stats ? statsText(task, copy) : "";
  return {
    key: `${test.slug}:${task.number}`,
    // A scanned task's words are on its picture; its prompt is only the number. The prompt is
    // rich text already escaped (rich-text.ts).
    prompt: `<small>${source ? `${escapeHtml(source)} · ` : ""}№ ${task.number}</small>${scanned ? "" : ` ${mathHtml(task.prompt)}`}`,
    media: scanned ? (task.scan ?? []) : task.media,
    options: scanned || task.groups ? task.options.map(() => "") : task.options.map(choice),
    correct: task.kind === "three" ? [...task.key].sort((a, b) => a - b) : task.key,
    explanation: `<b>${copy.rightAnswer}</b> ${escapeHtml(answerText(task))}.${stats ? ` ${escapeHtml(stats)}` : ""}`,
    letters: lettersOf(task),
    ...(scanned ? { scanned: true } : {}),
    ...(context ? { context } : {}),
    ...(task.kind === "open" ? { open: task.answer ?? [] } : {}),
    ...(task.kind === "three" ? { multiple: true } : {}),
    ...(task.kind === "order" ? { order: true } : {}),
    ...(task.kind === "match" || task.kind === "groups" ? { rows: scanned ? task.rows.map(() => "") : task.groups ? task.rows.map((_, row) => groupHtml(task, row, mathHtml)) : task.rows.map(choice) } : {}),
    ...(task.kind === "groups" && copy.groups ? { note: copy.groups } : {}),
  };
};

// The tasks the fewest participants got fully right: the report's P-value, lowest first.
// The share of participants who got the whole task right: the pick of the key for a
// single-answer task, the top score for the rest. The P-value is the average share of points,
// so for a task worth several points it is higher than the share of full answers.
export const fullShare = (task: OfficialTask): number | undefined =>
  task.kind === "single" && task.stats?.picks?.length ? task.stats.picks[task.key[0] ?? -1] : task.stats?.scores?.at(-1);

export const hardestTasks = (test: OfficialTest, count: number): OfficialTask[] =>
  test.tasks
    .filter((task) => fullShare(task) !== undefined)
    .sort((a, b) => (fullShare(a) ?? 0) - (fullShare(b) ?? 0))
    .slice(0, count);
