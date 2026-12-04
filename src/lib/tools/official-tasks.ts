// Official NMT tasks for the test player. There is no explanation of our own: after an answer the
// player shows УЦОЯО's key and, where the report has it, how the participants answered — the
// most common wrong option is often the lesson.
import type { OfficialTask, OfficialTest } from "@site/data/nmt-official/schema";
import { escapeHtml } from "./html";
import { choiceHtml } from "./media";
import type { PlayableQuestion } from "./quiz-player";

export type OfficialCopy = {
  rightAnswer: string;
  share: string;
  commonMistake: string;
  fullScore: string;
  noStats: string;
};

const percent = (value: number) => `${String(value).replace(".", ",")} %`;
const fill = (template: string, values: Record<string, string>) => template.replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? "");

export const lettersOf = (task: OfficialTask): string[] => task.options.map((option) => option.label);

export const answerText = (task: OfficialTask): string => {
  const letters = lettersOf(task);
  if (task.kind === "match") return task.key.map((option, row) => `${task.rows[row]?.label ?? row + 1} — ${letters[option] ?? ""}`).join(", ");
  if (task.kind === "order") return task.key.map((option) => letters[option] ?? "").join(" → ");
  if (task.kind === "three") return [...task.key].sort((a, b) => a - b).map((option) => letters[option] ?? "").join(", ");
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

// `source` names the test in the prompt when tasks of several years are mixed in one set.
export const officialQuestion = (task: OfficialTask, test: Pick<OfficialTest, "slug">, copy: OfficialCopy, source?: string): PlayableQuestion => {
  const choice = (item: OfficialTask["options"][number]) => choiceHtml({ ...(item.text ? { text: item.text } : {}), ...(item.media ? { media: item.media } : {}) });
  return {
    key: `${test.slug}:${task.number}`,
    prompt: `<small>${source ? `${escapeHtml(source)} · ` : ""}№ ${task.number}</small> ${escapeHtml(task.prompt)}`,
    media: task.media,
    options: task.options.map(choice),
    correct: task.kind === "three" ? [...task.key].sort((a, b) => a - b) : task.key,
    explanation: `<b>${copy.rightAnswer}</b> ${escapeHtml(answerText(task))}.${task.stats ? ` ${escapeHtml(statsText(task, copy))}` : ""}`,
    letters: lettersOf(task),
    ...(task.kind === "three" ? { multiple: true } : {}),
    ...(task.kind === "order" ? { order: true } : {}),
    ...(task.kind === "match" ? { rows: task.rows.map(choice) } : {}),
  };
};

// The tasks the fewest participants got fully right: the report's P-value, lowest first.
export const hardestTasks = (test: OfficialTest, count: number): OfficialTask[] =>
  test.tasks
    .filter((task) => task.stats?.pValue !== undefined)
    .sort((a, b) => (a.stats?.pValue ?? 0) - (b.stats?.pValue ?? 0))
    .slice(0, count);
