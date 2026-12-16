// Texts of the tool-page OG covers, drawn by src/pages/og/[cover].astro.
import { officialTests, officialYears } from "@site/data/nmt-official";
import { NMT_SUBJECTS, SUBJECT_NAMES } from "@site/data/nmt-official/subjects";

export type Visual = "weeks" | "history" | "year" | "persons" | "stress" | "generator" | "cards" | "official";
// "official" draws the first task of the subject's latest test with УЦОЯО's real key.
export type CoverQuiz = { kicker: string; question: string; options: string[]; right: number };
export type Cover = { id: string; lang: "uk" | "en"; eyebrow: string; title: string; footnote: string; visual: Visual; quiz?: CoverQuiz };

const UK_FOOT = "Безкоштовно · без реєстрації";

export const covers: Cover[] = [
  { id: "tool-nmt", lang: "uk", eyebrow: "НМТ-2027", title: "Скільки днів до НМТ і як усе встигнути", footnote: UK_FOOT, visual: "weeks" },
  { id: "tool-nmt-history", lang: "uk", eyebrow: "НМТ · Історія України", title: "Дати, персоналії і тести з історії України", footnote: UK_FOOT, visual: "history" },
  { id: "tool-nmt-history-dates", lang: "uk", eyebrow: "НМТ · Історія України", title: "Усі дати історії України для НМТ", footnote: "Картки · тест · таблиця", visual: "year" },
  { id: "tool-nmt-history-persons", lang: "uk", eyebrow: "НМТ · Історія України", title: "Персоналії: хто є хто до НМТ", footnote: "Картки · тест · таблиця", visual: "persons" },
  { id: "tool-nmt-stress", lang: "uk", eyebrow: "НМТ · Українська мова", title: "Наголоси НМТ: тренажер з картками", footnote: "Картки · тест · увесь список", visual: "stress" },
  { id: "tool-test-generator", lang: "uk", eyebrow: "Інструмент · ШІ", title: "Генератор тестів з конспекту", footnote: UK_FOOT, visual: "generator" },
  { id: "tool-notes-to-flashcards", lang: "en", eyebrow: "Free tool · AI", title: "Turn your notes into flashcards", footnote: "Free · no sign-up", visual: "cards" },
  ...NMT_SUBJECTS.filter((subject) => subject !== "history").map((subject): Cover => {
    const years = officialYears(subject);
    const test = officialTests.find((candidate) => candidate.subject === subject && candidate.year === years[0] && candidate.variant !== "demo");
    const task = test?.tasks.find((candidate) => candidate.kind === "single");
    return {
      id: `tool-nmt-${subject}`,
      lang: "uk",
      eyebrow: `НМТ · ${SUBJECT_NAMES[subject].name}`,
      // Word joiners keep "2024–2026" on one line.
      title: `Тести НМТ ${SUBJECT_NAMES[subject].of} ${years.at(-1)}\u2060–\u2060${years[0]} з відповідями`,
      footnote: UK_FOOT,
      visual: "official",
      ...(test && task
        ? (() => {
            const right = task.key[0] ?? 0;
            const shown = right > 3 ? [0, 1, 2, right] : [0, 1, 2, 3];
            return { quiz: { kicker: test.title, question: `Завдання ${task.number} з ${test.tasks.length}`, options: shown.map((index) => task.options[index]?.label ?? ""), right: shown.indexOf(right) } };
          })()
        : {}),
    };
  }),
];
