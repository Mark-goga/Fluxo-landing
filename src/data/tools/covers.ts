// Texts of the tool-page OG covers, drawn by src/pages/og/[cover].astro.
export type Visual = "weeks" | "history" | "year" | "persons" | "stress" | "generator" | "cards";
export type Cover = { id: string; lang: "uk" | "en"; eyebrow: string; title: string; footnote: string; visual: Visual };

const UK_FOOT = "Безкоштовно · без реєстрації";

export const covers: Cover[] = [
  { id: "tool-nmt", lang: "uk", eyebrow: "НМТ-2027", title: "Скільки днів до НМТ і як усе встигнути", footnote: UK_FOOT, visual: "weeks" },
  { id: "tool-nmt-history", lang: "uk", eyebrow: "НМТ · Історія України", title: "Дати, персоналії і тести з історії України", footnote: UK_FOOT, visual: "history" },
  { id: "tool-nmt-history-dates", lang: "uk", eyebrow: "НМТ · Історія України", title: "Усі дати історії України для НМТ", footnote: "Картки · тест · таблиця", visual: "year" },
  { id: "tool-nmt-history-persons", lang: "uk", eyebrow: "НМТ · Історія України", title: "Персоналії: хто є хто до НМТ", footnote: "Картки · тест · таблиця", visual: "persons" },
  { id: "tool-nmt-stress", lang: "uk", eyebrow: "НМТ · Українська мова", title: "Наголоси НМТ: тренажер з картками", footnote: "Картки · тест · увесь список", visual: "stress" },
  { id: "tool-test-generator", lang: "uk", eyebrow: "Інструмент · ШІ", title: "Генератор тестів з конспекту", footnote: UK_FOOT, visual: "generator" },
  { id: "tool-notes-to-flashcards", lang: "en", eyebrow: "Free tool · AI", title: "Turn your notes into flashcards", footnote: "Free · no sign-up", visual: "cards" },
];
