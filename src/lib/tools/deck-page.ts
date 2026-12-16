// The deck page (plans/fluxo-feature-pages §3.1): cards and a 20-question test drawn in the
// browser from the deck the page carries, no request and no account. A new set reseeds the
// draw; "repeat mistakes" asks only the items answered wrong. The test, the card round, the
// topic and the mistakes are kept in localStorage, so a reload continues where it stopped.
import { z } from "zod";
import { tunnelHeaders } from "@kit/lib/tunnel-headers";
import { requestWebAppEntry } from "@kit/lib/web-app-auth";
import { deckSchema } from "@site/data/decks/deck-schema";
import { saveEntry } from "@site/lib/claim-link";
import { mountCards, type PlayableCard } from "./card-player";
import { deckQuiz, type DeckPracticeCopy } from "./deck-practice";
import { mountQuiz, type QuizLabels } from "./quiz-player";
import { seededRandom } from "./random";
import { savedState } from "./saved";

const TEST_SIZE = 20;

// How a test set is drawn, so a reload rebuilds the same 20 questions.
const drawSchema = z.object({ seed: z.string(), only: z.array(z.string()).nullable() });
type Draw = z.infer<typeof drawSchema>;

const mistakesSchema = z.array(z.object({ key: z.string(), prompt: z.string(), answer: z.string() }));

const pageDataSchema = z.object({
  deck: deckSchema,
  cards: z.array(
    z.object({
      key: z.string(),
      topic: z.string(),
      kicker: z.string(),
      front: z.string(),
      hint: z.string(),
      back: z.string(),
      backSub: z.string(),
    }),
  ),
  copy: z.custom<DeckPracticeCopy>(),
  quizLabels: z.custom<QuizLabels>(),
  letters: z.array(z.string()),
});

const SET_CHECK_TIMEOUT_MS = 4_000;

// One small request before the dialog: is the catalog set this static page was synced with
// still there? A gone set sends the visitor to the generator instead of a dead claim screen;
// a backend that does not answer in time is no reason to stop someone who wants to save.
const setExists = async (url: string): Promise<boolean> => {
  try {
    const response = await fetch(url, { headers: tunnelHeaders(url), signal: AbortSignal.timeout(SET_CHECK_TIMEOUT_MS) });
    return response.status !== 404;
  } catch {
    return true;
  }
};

// "Save the deck to Fluxo" asks the page's sign-in dialog first, as the generator's "Save"
// does: it signs a new visitor in here and sends one the web app already knows straight to the
// set claim. Without the dialog the link opens the claim screen, which signs in there.
const wireDeckSave = (root: HTMLElement) => {
  root.querySelectorAll<HTMLAnchorElement>("a[data-deck-save]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const { deckSave: next, deckCheck: check, deckFallback: fallback } = link.dataset;
      if (!next) return;
      event.preventDefault();
      link.setAttribute("aria-busy", "true");
      void (check ? setExists(check) : Promise.resolve(true)).then((exists) => {
        link.removeAttribute("aria-busy");
        if (!exists) {
          window.location.assign(fallback ?? "/");
          return;
        }
        if (!requestWebAppEntry(saveEntry(next, "deck-save"))) window.location.assign(link.href);
      });
    });
  });
};

export const mountDeckPage = (root: HTMLElement) => {
  wireDeckSave(root);
  const source = root.querySelector<HTMLScriptElement>("script[data-deck-json]");
  const quizRoot = root.querySelector<HTMLElement>("[data-quiz-player]");
  const cardsRoot = root.querySelector<HTMLElement>("[data-card-player]");
  if (!source || !quizRoot || !cardsRoot) return;
  const data = pageDataSchema.parse(JSON.parse(source.textContent ?? "{}"));
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-deck-topic]"));
  const mistakesList = root.querySelector<HTMLElement>("[data-deck-mistakes]");
  const mistakesCount = root.querySelector<HTMLElement>("[data-deck-mistakes-count]");
  const mistakesBox = root.querySelector<HTMLElement>("[data-deck-mistakes-box]");
  const mistakesAgain = root.querySelector<HTMLButtonElement>("[data-deck-mistakes-again]");

  const quizSlot = `deck:${data.deck.slug}`;
  const savedMistakes = savedState(`deck-mistakes:${data.deck.slug}`, mistakesSchema);
  let mistakes = savedMistakes.read() ?? [];

  const renderMistakes = () => {
    if (!mistakesList || !mistakesCount || !mistakesBox) return;
    mistakesBox.hidden = mistakes.length === 0;
    mistakesCount.textContent = String(mistakes.length);
    mistakesList.replaceChildren(
      ...mistakes.map((mistake) => {
        const row = document.createElement("li");
        const prompt = document.createElement("span");
        const answer = document.createElement("b");
        prompt.textContent = mistake.prompt;
        answer.textContent = mistake.answer;
        row.append(prompt, answer);
        return row;
      }),
    );
  };

  const cards = mountCards(cardsRoot, { save: data.deck.slug });
  const showTopic = (topic: string | null) => {
    chips.forEach((chip) => chip.setAttribute("aria-pressed", String((chip.dataset.deckTopic || null) === topic)));
    const chosen: PlayableCard[] = data.cards.filter((card) => topic === null || card.topic === topic);
    cards.load(chosen, topic ?? undefined);
  };

  const build = (draw: Draw) =>
    deckQuiz(data.deck, TEST_SIZE, seededRandom(draw.seed), data.copy, draw.only ? new Set(draw.only) : null);

  const start = (only: string[] | null) => {
    const draw: Draw = { seed: `${Date.now()}:${Math.random()}`, only };
    quiz.load(build(draw), { key: quizSlot, set: draw });
  };

  const quiz = mountQuiz(quizRoot, {
    labels: data.quizLabels,
    letters: data.letters,
    onAnswer: (answer) => {
      mistakes = answer.ok
        ? mistakes.filter((mistake) => mistake.key !== answer.key)
        : [...mistakes.filter((mistake) => mistake.key !== answer.key), answer];
      savedMistakes.write(mistakes);
      renderMistakes();
    },
    onAgain: () => start(null),
    onMistakesAgain: (keys) => start(keys),
  });

  mistakesAgain?.addEventListener("click", () => {
    if (mistakes.length === 0) return;
    start(mistakes.map((mistake) => mistake.key));
    quizRoot.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  chips.forEach((chip) => chip.addEventListener("click", () => showTopic(chip.dataset.deckTopic || null)));

  const resumed = quiz.resume(quizSlot, (set) => {
    const draw = drawSchema.safeParse(set);
    return draw.success ? build(draw.data) : null;
  });
  if (!resumed) {
    const draw: Draw = { seed: `${data.deck.slug}@${data.deck.version}`, only: null };
    quiz.load(build(draw), { key: quizSlot, set: draw });
  }
  const savedTopic = cards.savedScope();
  const knownTopic = chips.some((chip) => chip.dataset.deckTopic && chip.dataset.deckTopic === savedTopic);
  showTopic(knownTopic ? savedTopic : null);
  renderMistakes();
};
