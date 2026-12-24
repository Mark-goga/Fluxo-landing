// The NMT history test page: a mock test of 30 real NMT tasks of past years, or a topic set of
// the topic's official tasks topped up from the dates and persons decks. Drawn in the browser
// from the page's own JSON file (`data-test-src`), no account. The running set, its answers and
// the chosen topic survive a reload (localStorage).
import { z } from "zod";
import type { OfficialTest } from "@site/data/nmt-official/schema";
import { deckSchema } from "@site/data/decks/deck-schema";
import type { DeckPracticeCopy } from "./deck-practice";
import { officialMockSet, officialPool, topicMixedSet } from "./mixed-sets";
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
  tests: z.custom<OfficialTest[]>(Array.isArray),
  copy: z.custom<NmtTaskCopy>(),
  officialCopy: z.custom<OfficialCopy>(),
  trainingLabel: z.string(),
  practice: z.custom<DeckPracticeCopy>(),
  quizLabels: z.custom<QuizLabels>(),
  letters: z.array(z.string()),
});

export type NmtTestPageData = z.infer<typeof pageDataSchema>;

const loadPageData = async (path: string): Promise<NmtTestPageData> => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return pageDataSchema.parse(await response.json());
};

type Parts = { root: HTMLElement; quizRoot: HTMLElement; picker: HTMLSelectElement };

const mountTest = ({ root, quizRoot, picker }: Parts, data: NmtTestPageData) => {
  const pool = officialPool(data.tests);
  const title = root.querySelector<HTMLElement>(".qp-title");
  const topics = new Set(Array.from(picker.options, (option) => option.value).filter(Boolean));

  const build = ({ topic, seed }: Draw) => {
    const random = seededRandom(seed);
    return topic === null
      ? officialMockSet(pool, random, data.officialCopy)
      : topicMixedSet(pool, data, topic, random, data.officialCopy, data.copy, data.practice, data.trainingLabel);
  };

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
    onAgain: () => start(picker.value || null),
  });

  const resumed = quiz.resume(SLOT, (set) => {
    const draw = drawSchema.safeParse(set);
    if (!draw.success || (draw.data.topic !== null && !topics.has(draw.data.topic))) return null;
    showTopic(draw.data.topic);
    return build(draw.data);
  });
  if (!resumed) start(null, `nmt-history-mock@${pool.length}`);
  return { start };
};

export const mountNmtTestPage = (root: HTMLElement) => {
  const path = root.dataset.testSrc;
  const quizRoot = root.querySelector<HTMLElement>("[data-quiz-player]");
  const picker = root.querySelector<HTMLSelectElement>("[data-test-topic-select]");
  const notice = root.querySelector<HTMLElement>("[data-test-failed]");
  if (!path || !quizRoot || !picker) return;

  const open = async () => {
    try {
      return mountTest({ root, quizRoot, picker }, await loadPageData(path));
    } catch (error) {
      console.error("NMT history test:", error);
      if (notice) notice.hidden = false;
      return null;
    }
  };
  const test = open();
  // A topic chosen while the tasks are still loading starts as soon as they are here.
  const start = async (topic: string | null) => (await test)?.start(topic);

  picker.addEventListener("change", () => void start(picker.value || null));
  root.querySelectorAll<HTMLElement>("[data-test-topic]").forEach((button) =>
    button.addEventListener("click", () => {
      void start(button.dataset.testTopic || null);
      quizRoot.scrollIntoView({ behavior: "smooth", block: "start" });
    }),
  );
  notice?.querySelector("button")?.addEventListener("click", () => window.location.reload());
};
