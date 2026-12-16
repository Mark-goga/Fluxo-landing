// A year of official NMT tests: one player, a switch between the year's variants. The questions
// are built at build time (official-tasks.ts), so the page carries them ready to play. Every
// variant keeps its own progress in localStorage, and the page reopens the variant last played.
import { z } from "zod";
import { mountQuiz, type PlayableQuestion, type QuizLabels } from "./quiz-player";
import { savedState } from "./saved";

const pageDataSchema = z.object({
  // The variant last played is remembered per subject and year.
  scope: z.string(),
  parts: z.array(z.object({ slug: z.string(), title: z.string(), questions: z.array(z.custom<PlayableQuestion>()) })),
  quizLabels: z.custom<QuizLabels>(),
  letters: z.array(z.string()),
});

const slotOf = (slug: string) => `official:${slug}`;

export const mountOfficialTestPage = (root: HTMLElement) => {
  const source = root.querySelector<HTMLScriptElement>("script[data-official-json]");
  const quizRoot = root.querySelector<HTMLElement>("[data-quiz-player]");
  if (!source || !quizRoot) return;
  const data = pageDataSchema.parse(JSON.parse(source.textContent ?? "{}"));
  const switches = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-official-part]"));
  const title = quizRoot.querySelector<HTMLElement>(".qp-title");
  const lastPart = savedState(`official-part:${data.scope}`, z.string());
  let current = data.parts[0];

  const quiz = mountQuiz(quizRoot, {
    labels: data.quizLabels,
    letters: data.letters,
    onAgain: () => current && quiz.load(current.questions, { key: slotOf(current.slug) }),
  });

  const show = (slug: string) => {
    current = data.parts.find((part) => part.slug === slug) ?? data.parts[0];
    if (!current) return;
    const questions = current.questions;
    switches.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.officialPart === current?.slug)));
    if (title) title.textContent = current.title;
    lastPart.write(current.slug);
    if (!quiz.resume(slotOf(current.slug), () => questions)) quiz.load(questions, { key: slotOf(current.slug) });
  };

  switches.forEach((button) => button.addEventListener("click", () => show(button.dataset.officialPart ?? "")));
  show(lastPart.read() ?? current?.slug ?? "");
};
