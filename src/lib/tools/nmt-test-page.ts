// The NMT history test page: a mock test of 30 real NMT tasks of past years, or a topic set of
// the topic's official tasks topped up from the dates and persons decks. Drawn in the browser
// from what the page carries; no request and no account. The running set, its answers and the
// chosen topic survive a reload (localStorage).
import { z } from "zod";
import { deckSchema } from "@site/data/decks/deck-schema";
import type { DeckPracticeCopy } from "./deck-practice";
import { officialMockSet, topicMixedSet, type PooledTask } from "./mixed-sets";
import type { NmtTaskCopy } from "./nmt-tasks";
import type { OfficialCopy } from "./official-tasks";
import { mountQuiz, type QuizLabels } from "./quiz-player";
import { seededRandom } from "./random";

const SLOT = "nmt-history-tests";

// A set is rebuilt from its topic and seed, so a reload shows the same tasks.
const drawSchema = z.object({ topic: z.string().nullable(), seed: z.string() });
type Draw = z.infer<typeof drawSchema>;

const pageDataSchema = z.object({
  dates: deckSchema,
  persons: deckSchema,
  pool: z.custom<PooledTask[]>(),
  copy: z.custom<NmtTaskCopy>(),
  officialCopy: z.custom<OfficialCopy>(),
  trainingLabel: z.string(),
  practice: z.custom<DeckPracticeCopy>(),
  quizLabels: z.custom<QuizLabels>(),
  letters: z.array(z.string()),
});

export const mountNmtTestPage = (root: HTMLElement) => {
  const source = root.querySelector<HTMLScriptElement>("script[data-test-json]");
  const quizRoot = root.querySelector<HTMLElement>("[data-quiz-player]");
  const picker = root.querySelector<HTMLSelectElement>("[data-test-topic-select]");
  if (!source || !quizRoot || !picker) return;
  const data = pageDataSchema.parse(JSON.parse(source.textContent ?? "{}"));
  const title = root.querySelector<HTMLElement>(".qp-title");

  const topics = new Set(Array.from(picker.options, (option) => option.value).filter(Boolean));

  const build = ({ topic, seed }: Draw) => {
    const random = seededRandom(seed);
    return topic === null
      ? officialMockSet(data.pool, random, data.officialCopy)
      : topicMixedSet(data.pool, data, topic, random, data.officialCopy, data.copy, data.practice, data.trainingLabel);
  };

  const chosen = () => picker.value || null;

  const showTopic = (topic: string | null) => {
    picker.value = topic ?? "";
    if (title) title.textContent = picker.selectedOptions[0]?.dataset.short ?? "";
  };

  const start = (topic: string | null, seed = `${Date.now()}:${Math.random()}`) => {
    showTopic(topic);
    const draw: Draw = { topic, seed };
    quiz.load(build(draw), { key: SLOT, set: draw });
  };

  const quiz = mountQuiz(quizRoot, {
    labels: data.quizLabels,
    letters: data.letters,
    onAgain: () => start(chosen()),
  });

  picker.addEventListener("change", () => start(chosen()));
  root.querySelectorAll<HTMLElement>("[data-test-topic]").forEach((button) =>
    button.addEventListener("click", () => {
      start(button.dataset.testTopic || null);
      quizRoot.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
  );

  const resumed = quiz.resume(SLOT, (set) => {
    const draw = drawSchema.safeParse(set);
    if (!draw.success || (draw.data.topic !== null && !topics.has(draw.data.topic))) return null;
    showTopic(draw.data.topic);
    return build(draw.data);
  });
  if (!resumed) start(null, `nmt-history-mock@${data.pool.length}`);
};
