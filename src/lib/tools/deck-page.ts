// The deck page (plans/fluxo-feature-pages §3.1): cards and a 20-question test drawn in the
// browser from the deck the page carries, no request and no account. A new set reseeds the
// draw; "repeat mistakes" asks only the items answered wrong. The test, the card round, the
// topic and the mistakes are kept in localStorage, so a reload continues where it stopped.
import { z } from "zod";
import { visitUtm } from "@kit/lib/store-attribution";
import { createTurnstile } from "@kit/lib/turnstile";
import { requestWebAppEntry } from "@kit/lib/web-app-auth";
import { deckSchema } from "@site/data/decks/deck-schema";
import { CatalogDraftError, createCatalogDraft } from "@site/lib/catalog/catalog-api";
import { openPath, openUrl, saveEntry } from "@site/lib/catalog/open-link";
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

// "Save the deck to Fluxo": the catalog puts the deck's set, by slug, behind a code (one
// invisible Turnstile check), then the page's sign-in dialog signs a new visitor in here and
// sends one the web app already knows straight to /open/<code>. A set the catalog no longer
// has sends the visitor to the generator; without the dialog the link opens the code itself.
const wireDeckSave = (root: HTMLElement) => {
  root.querySelectorAll<HTMLAnchorElement>("a[data-deck-slug]").forEach((link) => {
    const { deckSlug: slug, deckPage: page = "/", deckFallback: fallback = "/", apiBase = "", siteKey = "", appUrl = "" } = link.dataset;
    const captcha = link.parentElement?.querySelector<HTMLElement>("[data-deck-captcha]");
    if (!slug || !captcha) return;
    const turnstile = createTurnstile(siteKey, captcha);
    link.addEventListener("click", (event) => {
      event.preventDefault();
      link.setAttribute("aria-busy", "true");
      void (async () => {
        try {
          const turnstileToken = await turnstile.token();
          const code = await createCatalogDraft(apiBase, { item: { slug }, sourcePage: page, utm: visitUtm(window), turnstileToken });
          const next = openPath(code, "deck", page);
          if (!requestWebAppEntry(saveEntry(next, "deck-save"))) window.location.assign(openUrl(appUrl, next));
        } catch (error) {
          const gone = error instanceof CatalogDraftError && error.failure === "gone";
          window.location.assign(gone ? fallback : link.href);
        } finally {
          link.removeAttribute("aria-busy");
        }
      })();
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
    // A chip may stand for several topics of the deck (data-deck-topics); its name is then only its own.
    const chip = chips.find((entry) => topic !== null && entry.dataset.deckTopic === topic);
    const topics = z.array(z.string()).parse(JSON.parse(chip?.dataset.deckTopics ?? JSON.stringify([topic ?? ""])));
    const chosen: PlayableCard[] = data.cards.filter((card) => topic === null || topics.includes(card.topic));
    cards.load(chosen, topic ?? undefined);
    // The dropdown (TopicPicker) shows the chosen topic on its button.
    const name = root.querySelector<HTMLElement>("[data-deck-topic-name]");
    const button = name?.closest<HTMLButtonElement>("button");
    const picked = chips.find((entry) => (entry.dataset.deckTopic || null) === topic);
    if (!name || !button || !picked) return;
    name.textContent = topic ?? picked.firstElementChild?.textContent ?? "";
    button.setAttribute("aria-label", `${button.dataset.tpLabel}: ${name.textContent}`);
  };

  const build = (draw: Draw) =>
    deckQuiz(data.deck, TEST_SIZE, seededRandom(draw.seed), data.copy, draw.only ? new Set(draw.only) : null);

  const start = (only: string[] | null) => {
    const draw: Draw = { seed: `${Date.now()}:${Math.random()}`, only };
    quiz.load(build(draw), { key: quizSlot, set: draw });
  };

  const quiz = mountQuiz(quizRoot, {
    confirm: quizRoot.classList.contains("qp--app"),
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
