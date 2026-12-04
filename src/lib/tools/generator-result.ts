// A generator result (or the page's sample) as the quiz and card players take it.
import type { PlayableCard } from "./card-player";
import { escapeHtml } from "./html";
import type { PlayableQuestion } from "./quiz-player";

export type ResultQuestion = {
  type: "single" | "multiple" | "trueFalse";
  question: string;
  options: string[];
  correct: number[];
  explanation: string;
};

export type GeneratorResult = {
  quiz: { questions: ResultQuestion[] } | null;
  flashcards: { cards: { front: string; back: string }[] } | null;
};

export const resultQuestions = (result: GeneratorResult, key: string): PlayableQuestion[] =>
  (result.quiz?.questions ?? []).map((question, index) => ({
    key: `${key}:${index}`,
    prompt: escapeHtml(question.question),
    options: question.options.map(escapeHtml),
    correct: question.correct,
    explanation: escapeHtml(question.explanation),
    multiple: question.type === "multiple",
  }));

export const resultCards = (result: GeneratorResult, key: string, hint: string): PlayableCard[] =>
  (result.flashcards?.cards ?? []).map((card, index) => ({
    key: `${key}:${index}`,
    kicker: "",
    front: escapeHtml(card.front),
    hint: escapeHtml(hint),
    back: escapeHtml(card.back),
    backSub: "",
  }));
