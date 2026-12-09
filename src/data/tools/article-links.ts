import { NOTES_TO_FLASHCARDS_PATH } from "./pages";
import { toolPaths } from "./shared-uk";

// Blog article -> tool page, rendered after the article body (FEATURE-PAGES.md §7: articles with
// an action intent lead into a tool, not to a store). Keyed by "<locale>/<slug>". Each anchor
// says what the target page is about, and the anchors differ so no two articles repeat one.
export type ArticleToolLink = { href: string; eyebrow: string; title: string; text: string; cta: string };

export const articleToolLinks: Record<string, ArticleToolLink> = {
  "uk/how-to-remember-what-you-learn": {
    href: toolPaths.generator,
    eyebrow: "Спробуй на своєму конспекті",
    title: "Генератор тестів з конспекту",
    text: "Встав конспект — отримаєш тест з поясненнями і картки. Fluxo нагадає повторити, коли почнеш забувати.",
    cta: "Створити тест",
  },
  "uk/how-to-learn-without-forgetting": {
    href: toolPaths.hub,
    eyebrow: "Готуєшся до НМТ?",
    title: "План повторень до НМТ-2027",
    text: "Лічильник днів і калькулятор: скільки карток на день вчити, щоб до іспиту нічого не забути.",
    cta: "Порахувати план",
  },
  "uk/best-study-routine": {
    href: toolPaths.hub,
    eyebrow: "Розклад до іспиту",
    title: "Скільки днів до НМТ і як усе встигнути",
    text: "План на кожен день до НМТ-2027 і готові колоди з історії та української.",
    cta: "Відкрити план",
  },
  "uk/the-second-brain-for-learning": {
    href: toolPaths.generator,
    eyebrow: "Від нотаток до повторення",
    title: "Тест і картки зі своїх нотаток",
    text: "Встав нотатку — отримаєш питання з поясненнями і картки, які повертаються за розкладом.",
    cta: "Спробувати",
  },
  "uk/how-to-track-learning-progress": {
    href: toolPaths.hub,
    eyebrow: "Прогрес до іспиту",
    title: "Калькулятор: скільки вчити на день до НМТ",
    text: "Обери, що вчиш, — і побачиш, скільки нових карток на день треба, щоб устигнути до травня.",
    cta: "Порахувати",
  },
  "uk/best-way-to-learn-new-vocabulary": {
    href: toolPaths.stress,
    eyebrow: "Для НМТ з української",
    title: "Тренажер наголосів НМТ",
    text: "Картки і тест на слова зі списку наголосів: ті, в яких помиляєшся, повертаються частіше.",
    cta: "Тренувати наголоси",
  },
  "uk/how-to-study-while-working-full-time": {
    href: toolPaths.generator,
    eyebrow: "Коли часу мало",
    title: "Тест з конспекту за 20 секунд",
    text: "Не переписуй картки вручну: встав конспект, і за хвилину в тебе є тест для повторення.",
    cta: "Створити тест",
  },
  "en/how-to-make-flashcards-from-notes-with-ai-gemini": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Try it on your notes",
    title: "Turn your notes into flashcards, free",
    text: "Paste a paragraph from your notes and get flashcards and a quiz in seconds. No prompt, no sign-up.",
    cta: "Make flashcards",
  },
  "en/how-to-build-an-ai-quiz-generator-from-notes-with-a-local-llm": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Skip the setup",
    title: "Make a quiz from your notes in the browser",
    text: "No model to install: paste your notes and get a quiz with explanations and a set of flashcards.",
    cta: "Try it",
  },
  "en/how-to-convert-pdf-to-anki-flashcards-using-ai": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "No PDF tooling needed",
    title: "Paste the text, get flashcards",
    text: "Copy a section of your PDF, paste it, and get cards with one fact each — ready in seconds.",
    cta: "Make flashcards",
  },
  "en/ai-flashcard-generator-chatgpt-to-anki-cloze-cards": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Without the prompt work",
    title: "Free AI flashcard maker for your notes",
    text: "Paste your notes and get flashcards and a quiz without writing a prompt.",
    cta: "Try the maker",
  },
  "en/ai-flashcard-generator-from-pdf-fluxo-vs-anki-vs-remnote-vs-mochi-vs-quizlet": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Try Fluxo's generator",
    title: "Notes to flashcards in one paste",
    text: "See the cards Fluxo makes from your own notes before you install anything.",
    cta: "Try it free",
  },
  "en/how-to-make-good-flashcards-that-actually-stick": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Put the rules to work",
    title: "Generate one-fact flashcards from your notes",
    text: "Paste your notes and get short cards with one fact each, then keep the ones that work.",
    cta: "Make flashcards",
  },
  "en/note-taking-apps-that-generate-flashcards-fluxo-vs-anki-vs-remnote-vs-mochi-vs-quizlet": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Try it without installing",
    title: "Turn notes into flashcards in your browser",
    text: "Paste a page of notes and see what the cards look like — free and without an account.",
    cta: "Try it",
  },
  "en/why-rereading-notes-doesn-t-work-and-what-does": {
    href: NOTES_TO_FLASHCARDS_PATH,
    eyebrow: "Test yourself instead",
    title: "Make a quiz from the notes you were going to reread",
    text: "Paste them in and answer questions instead of reading the same page again.",
    cta: "Make a quiz",
  },
};
