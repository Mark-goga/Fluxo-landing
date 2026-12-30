// The test on tool and deck pages: one question at a time, single or several right answers,
// an explanation after each answer and a result with the mistakes at the end. Questions come
// in as safe HTML (deck-practice.ts builds them, the generator escapes the AI's text).
// NMT tasks add two answer forms: `order` (pick every option in order; `correct` lists them
// in the right order) and `rows` (matching: one option per row; `correct[row]` is its option).
// `media` are pictures under the prompt; an option or a row may hold its own (media.ts).
// Official tasks shown as printed add `open` (the answer is typed: one field per part, `open`
// holds the right ones) and `context` (the shared text the task is about, above the question).
// An option with no text is a bare letter button: the letters are on the task's picture.
// A test loaded with a save slot keeps its progress in localStorage (saved.ts): a reload
// returns to the same question with the same answers. The slot also stores `set`, the
// caller's own description of how to rebuild the questions, so a random set comes back
// identical instead of being stored whole.
import { z } from "zod";
import { hasMedia, mediaHtml, type QuizMedia } from "./media";
import { ownWheel } from "./own-wheel";
import { savedState } from "./saved";

export type PlayableQuestion = {
  key: string;
  prompt: string;
  media?: QuizMedia[];
  options: string[];
  correct: number[];
  explanation: string;
  multiple?: boolean;
  order?: boolean;
  rows?: string[];
  letters?: string[];
  open?: string[];
  context?: { title: string; html: string; open: boolean };
  scanned?: boolean;
  // A hint of the question's own, in place of the one for its kind.
  note?: string;
};

export type QuizLabels = {
  question: string;
  of: string;
  next: string;
  check: string;
  finish: string;
  right: string;
  wrong: string;
  score: string;
  multiple: string;
  order?: string;
  match?: string;
  result: string;
  again: string;
  mistakesAgain: string;
  statQuestions?: string;
  statAccuracy?: string;
  statTime?: string;
  mistakesTitle: string;
  perfect: string;
  zoomClose?: string;
  open?: string;
  openPart?: string;
};

export type QuizAnswer = { key: string; ok: boolean; prompt: string; answer: string };

export type QuizSlot = { key: string; set?: unknown };

const savedQuizSchema = z.object({
  set: z.unknown(),
  keys: z.array(z.string()),
  index: z.number().int().min(0),
  picks: z.array(z.array(z.union([z.number().int(), z.string()]).nullable())),
  pending: z.array(z.union([z.number().int(), z.string()]).nullable()),
  done: z.boolean(),
  seconds: z.number().min(0).optional(),
});

const savedQuiz = (key: string) => savedState(`quiz:${key}`, savedQuizSchema);

type Options = {
  // Every answer is chosen first and then checked, as in the app; without it a single answer is
  // checked by the click itself.
  confirm?: boolean;
  labels: QuizLabels;
  letters: string[];
  onAnswer?: (answer: QuizAnswer) => void;
  onAgain?: () => void;
  onMistakesAgain?: (keys: string[]) => void;
};

const part = <T extends HTMLElement>(root: HTMLElement, name: string): T => {
  const element = root.querySelector<T>(`[data-qp="${name}"]`);
  if (!element) throw new Error(`quiz part "${name}" is missing`);
  return element;
};

const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((value) => b.includes(value));
const sameList = (a: number[], b: number[]) => a.length === b.length && a.every((value, position) => b[position] === value);

type Choice = number | string | null;

const isMatch = (question: PlayableQuestion) => Boolean(question.rows?.length);
const isOpen = (question: PlayableQuestion) => Boolean(question.open?.length);
const needsCheck = (question: PlayableQuestion) => Boolean(question.multiple || question.order || isMatch(question) || isOpen(question));
const numbersOf = (chosen: Choice[]): number[] => chosen.filter((value): value is number => typeof value === "number");

// "-2.5", "–2,5" and " -2,50" are the same answer; a typed answer that is not a number is
// compared as text.
const normalAnswer = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "").replace(/[−–—‒]/g, "-").replace(".", ",");
const sameAnswer = (typed: string, right: string) => {
  const [a, b] = [normalAnswer(typed), normalAnswer(right)];
  const [x, y] = [Number(a.replace(",", ".")), Number(b.replace(",", "."))];
  return a !== "" && (a === b || (Number.isFinite(x) && Number.isFinite(y) && Math.abs(x - y) < 1e-9));
};

const rightAnswer = (question: PlayableQuestion, letters: string[]): string => {
  if (question.open) return question.open.join("; ");
  if (question.rows) {
    return question.rows
      .map((row, position) => `${position + 1} — ${letters[question.correct[position] ?? -1] ?? ""} ${question.options[question.correct[position] ?? -1] ?? ""}`)
      .join("; ");
  }
  return question.correct.map((position) => question.options[position]).join(question.order ? " → " : ", ");
};

export const mountQuiz = (root: HTMLElement, options: Options) => {
  const { labels, letters } = options;
  const parts = {
    body: part(root, "body"),
    progress: part(root, "progress"),
    pos: part(root, "pos"),
    total: part(root, "total"),
    scoreOk: part(root, "score-ok"),
    scoreAll: part(root, "score-all"),
    question: part(root, "question"),
    media: part(root, "media"),
    note: part(root, "note"),
    list: part(root, "options"),
    explain: part(root, "explain"),
    verdict: part(root, "verdict"),
    explanation: part(root, "explanation"),
    check: part<HTMLButtonElement>(root, "check"),
    next: part<HTMLButtonElement>(root, "next"),
    result: part(root, "result"),
    resultScore: part(root, "result-score"),
    mistakes: part(root, "mistakes"),
    again: part<HTMLButtonElement>(root, "again"),
    mistakesAgain: part<HTMLButtonElement>(root, "mistakes-again"),
  };
  const contextPart = root.querySelector<HTMLElement>('[data-qp="context"]');

  let questions: PlayableQuestion[] = [];
  let index = 0;
  let picked: number[] = [];
  let answers: QuizAnswer[] = [];
  let answeredPicks: Choice[][] = [];
  let typed: string[] = [];
  let done = false;
  let slot: QuizSlot | null = null;

  // Time spent on the test: the clock starts with the first answer, not with the page.
  let spent = 0;
  let since: number | null = null;
  const seconds = () => Math.round((spent + (since === null ? 0 : Date.now() - since)) / 1000);

  const panel = parts.question.closest<HTMLElement>(".qp-panel");
  const stat = (name: string) => root.querySelector<HTMLElement>(`[data-qp="stat-${name}"]`);

  const current = () => questions[index];
  const confirms = (question: PlayableQuestion) => Boolean(options.confirm) || needsCheck(question);

  const optionButtons = () => Array.from(parts.list.querySelectorAll<HTMLButtonElement>(".qp-option"));
  const lettersOf = (question: PlayableQuestion) => question.letters ?? letters;

  const openInputs = () => Array.from(parts.list.querySelectorAll<HTMLInputElement>(".qp-open-input"));

  const optionsHtml = (question: PlayableQuestion) => {
    const marks = lettersOf(question);
    if (question.open) {
      const many = question.open.length > 1;
      return `<li class="qp-open">${question.open
        .map(
          (_, part) =>
            `<label class="qp-open-field">${many ? `<span class="qp-open-part">${part + 1}</span>` : ""}<input class="qp-open-input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-part="${part}" aria-label="${labels.openPart ?? ""} ${part + 1}"><span class="qp-verdict" aria-hidden="true"></span></label>`,
        )
        .join("")}</li>`;
    }
    if (isMatch(question)) {
      const choices = question.options.every((option) => !option)
        ? ""
        : question.options
            .map((option, position) => `<li class="qp-static"><span class="qp-letter">${marks[position] ?? position + 1}</span><span class="qp-text">${option}</span></li>`)
            .join("");
      const rows = (question.rows ?? [])
        .map(
          (row, rowIndex) =>
            `<div class="qp-match-row" data-row="${rowIndex}"><span class="qp-match-num">${rowIndex + 1}</span><span class="qp-match-text">${row}</span><span class="qp-match-cells">${question.options
              .map((_, position) => `<button class="qp-cell" type="button" data-row="${rowIndex}" data-index="${position}" aria-pressed="false" aria-label="${rowIndex + 1} — ${marks[position] ?? position + 1}">${marks[position] ?? position + 1}</button>`)
              .join("")}</span></div>`,
        )
        .join("");
      return `${choices}<li class="qp-match">${rows}</li>`;
    }
    return question.options
      .map(
        (option, position) =>
          `<li><button class="tl-option qp-option" type="button" data-index="${position}" aria-pressed="false"><span class="qp-letter">${marks[position] ?? position + 1}</span><span class="qp-text">${option}</span><span class="qp-verdict" aria-hidden="true"></span></button></li>`,
      )
      .join("");
  };

  const markOrder = () => {
    optionButtons().forEach((button) => {
      const place = picked.indexOf(Number(button.dataset.index));
      button.classList.toggle("is-picked", place >= 0);
      button.setAttribute("aria-pressed", String(place >= 0));
      const verdict = button.querySelector<HTMLElement>(".qp-verdict");
      if (verdict) verdict.dataset.place = place >= 0 ? String(place + 1) : "";
    });
  };

  const matchPicks: number[] = [];

  const chosenOf = (question: PlayableQuestion): Choice[] =>
    isOpen(question) ? [...typed] : isMatch(question) ? (question.rows ?? []).map((_, row) => matchPicks[row] ?? null) : [...picked];

  const persist = () => {
    if (!slot || questions.length === 0) return;
    const question = current();
    const answered = answers.length > index;
    savedQuiz(slot.key).write({
      set: slot.set ?? null,
      keys: questions.map((entry) => entry.key),
      index,
      picks: answeredPicks,
      pending: question && !answered && !done ? chosenOf(question) : [],
      done,
      seconds: seconds(),
    });
  };

  const ready = (question: PlayableQuestion) => {
    if (question.open) return question.open.every((_, part) => (typed[part] ?? "").trim() !== "");
    if (isMatch(question)) return (question.rows ?? []).every((_, row) => matchPicks[row] !== undefined);
    if (question.order) return picked.length === question.options.length;
    return picked.length > 0;
  };

  const renderProgress = () => {
    parts.progress.innerHTML = questions
      .map((_, position) => {
        const answer = answers[position];
        const state = answer ? (answer.ok ? "is-ok" : "is-bad") : position === index ? "is-current" : "";
        return `<li class="${state}"></li>`;
      })
      .join("");
    const ok = answers.filter((answer) => answer.ok).length;
    parts.scoreOk.textContent = String(ok);
    parts.scoreAll.textContent = String(answers.length);
  };

  const render = () => {
    const question = current();
    if (!question) return;
    picked = [];
    typed = [];
    parts.body.hidden = false;
    parts.result.hidden = true;
    parts.pos.textContent = String(index + 1);
    parts.total.textContent = String(questions.length);
    matchPicks.length = 0;
    parts.question.innerHTML = question.prompt;
    parts.media.innerHTML = (question.media ?? []).map((media) => mediaHtml(media, question.scanned ? "scan" : "task")).join("");
    parts.media.hidden = !question.media?.length;
    if (contextPart) {
      contextPart.innerHTML = question.context
        ? `<details class="qp-context"${question.context.open ? " open" : ""}><summary>${question.context.title}</summary>${question.context.html}</details>`
        : "";
      contextPart.hidden = !question.context;
    }
    const note = question.note ?? (isOpen(question) ? labels.open : isMatch(question) ? labels.match : question.order ? labels.order : question.multiple ? labels.multiple : undefined);
    parts.note.hidden = !note;
    parts.note.textContent = note ?? "";
    parts.list.classList.toggle("qp-options--match", isMatch(question));
    parts.list.classList.toggle("qp-options--media", question.options.some(hasMedia) || (question.rows ?? []).some(hasMedia));
    parts.list.classList.toggle("qp-options--letters", !isMatch(question) && !isOpen(question) && question.options.length > 0 && question.options.every((option) => !option));
    parts.list.classList.toggle("qp-options--open", isOpen(question));
    parts.list.innerHTML = optionsHtml(question);
    parts.explain.hidden = true;
    parts.list.classList.toggle("qp-options--multiple", Boolean(question.multiple));
    parts.check.hidden = !confirms(question);
    parts.check.disabled = true;
    parts.next.hidden = true;
    if (panel) {
      panel.scrollTop = 0;
      ownWheel(panel);
    }
    renderProgress();
    persist();
  };

  const isRight = (question: PlayableQuestion) =>
    question.open
      ? question.open.every((right, part) => sameAnswer(typed[part] ?? "", right))
      : isMatch(question)
      ? sameList(matchPicks, question.correct)
      : question.order
        ? sameList(picked, question.correct)
        : sameSet(picked, question.correct);

  const answerOf = (question: PlayableQuestion, ok: boolean): QuizAnswer => ({
    key: question.key,
    ok,
    prompt: question.prompt,
    answer: rightAnswer(question, lettersOf(question)),
  });

  // Paints the checked state of the current question from `picked` / `matchPicks`.
  const paintReveal = (question: PlayableQuestion, ok: boolean) => {
    if (question.open) {
      openInputs().forEach((input) => {
        const part = Number(input.dataset.part);
        input.value = typed[part] ?? "";
        input.disabled = true;
        const right = sameAnswer(typed[part] ?? "", question.open?.[part] ?? "");
        input.closest(".qp-open-field")?.classList.toggle("is-right", right);
        input.closest(".qp-open-field")?.classList.toggle("is-wrong", !right);
      });
    } else if (isMatch(question)) {
      parts.list.querySelectorAll<HTMLButtonElement>(".qp-cell").forEach((cell) => {
        cell.disabled = true;
        const row = Number(cell.dataset.row);
        const position = Number(cell.dataset.index);
        const right = question.correct[row] === position;
        cell.classList.toggle("is-picked", matchPicks[row] === position);
        cell.classList.toggle("is-right", right);
        cell.classList.toggle("is-wrong", matchPicks[row] === position && !right);
      });
    } else {
      if (question.order) markOrder();
      optionButtons().forEach((button, position) => {
        button.disabled = true;
        const right = question.order ? picked[question.correct.indexOf(position)] === position : question.correct.includes(position);
        const chosen = picked.includes(position);
        button.classList.toggle("is-right", right);
        button.classList.toggle("is-wrong", question.order ? !right : chosen && !right);
        button.classList.toggle("is-dim", !question.order && !chosen && !right);
      });
    }
    parts.verdict.textContent = ok ? labels.right : labels.wrong;
    parts.explain.dataset.state = ok ? "ok" : "bad";
    parts.explanation.innerHTML = question.explanation;
    parts.explain.hidden = false;
    parts.check.hidden = true;
    parts.next.hidden = false;
    parts.next.textContent = index === questions.length - 1 ? labels.finish : labels.next;
    if (panel) {
      ownWheel(panel);
      panel.scrollTo({ top: panel.scrollHeight, behavior: "smooth" });
    }
  };

  const reveal = () => {
    const question = current();
    if (!question || answers.length > index) return;
    const ok = isRight(question);
    answeredPicks = [...answeredPicks, chosenOf(question)];
    const answer = answerOf(question, ok);
    answers = [...answers, answer];
    paintReveal(question, ok);
    renderProgress();
    persist();
    options.onAnswer?.(answer);
    parts.next.focus({ preventScroll: true });
  };

  // Puts a stored choice back into `picked` / `matchPicks` for the current question.
  const restoreChoice = (question: PlayableQuestion, chosen: Choice[]) => {
    if (isOpen(question)) {
      typed = chosen.map((value) => (typeof value === "string" ? value : ""));
      openInputs().forEach((input) => {
        input.value = typed[Number(input.dataset.part)] ?? "";
      });
    } else if (isMatch(question)) {
      chosen.forEach((value, row) => {
        if (typeof value === "number") matchPicks[row] = value;
      });
      parts.list.querySelectorAll<HTMLButtonElement>(".qp-cell").forEach((cell) => {
        const on = matchPicks[Number(cell.dataset.row)] === Number(cell.dataset.index);
        cell.classList.toggle("is-picked", on);
        cell.setAttribute("aria-pressed", String(on));
      });
    } else {
      picked = numbersOf(chosen).filter((value) => value < question.options.length);
      if (question.order) markOrder();
      else
        optionButtons().forEach((button) => {
          const on = picked.includes(Number(button.dataset.index));
          button.classList.toggle("is-picked", on);
          button.setAttribute("aria-pressed", String(on));
        });
    }
    parts.check.disabled = !ready(question);
  };

  const showStats = (ok: number) => {
    const total = seconds();
    const values = { questions: String(answers.length), accuracy: `${Math.round((ok / Math.max(1, answers.length)) * 100)}%`, time: `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}` };
    Object.entries(values).forEach(([name, value]) => {
      const element = stat(name);
      if (element) element.textContent = value;
    });
  };

  const showResult = () => {
    done = true;
    spent = seconds() * 1000;
    since = null;
    const ok = answers.filter((answer) => answer.ok).length;
    const wrong = answers.filter((answer) => !answer.ok);
    parts.body.hidden = true;
    parts.result.hidden = false;
    parts.resultScore.textContent = labels.result.replace("{ok}", String(ok)).replace("{all}", String(answers.length));
    parts.mistakes.innerHTML = wrong.length
      ? `<p class="qp-mistakes-title">${labels.mistakesTitle}</p><ul>${wrong
          .map((answer) => `<li><span>${answer.prompt}</span><b>${answer.answer}</b></li>`)
          .join("")}</ul>`
      : `<p class="qp-perfect">${labels.perfect}</p>`;
    parts.mistakesAgain.hidden = wrong.length === 0 || !options.onMistakesAgain;
    parts.again.hidden = !options.onAgain;
    showStats(ok);
    parts.mistakes.scrollTop = 0;
    ownWheel(parts.mistakes);
    renderProgress();
    persist();
  };

  parts.list.addEventListener("input", (event) => {
    const question = current();
    const input = (event.target as HTMLElement).closest<HTMLInputElement>(".qp-open-input");
    if (!question || !input) return;
    typed[Number(input.dataset.part)] = input.value;
    parts.check.disabled = !ready(question);
    persist();
  });

  parts.list.addEventListener("keydown", (event) => {
    const question = current();
    if (event.key !== "Enter" || !question || !isOpen(question) || !ready(question)) return;
    event.preventDefault();
    reveal();
  });

  parts.list.addEventListener("click", (event) => {
    const question = current();
    if (!question) return;
    since ??= Date.now();
    const cell = (event.target as HTMLElement).closest<HTMLButtonElement>(".qp-cell");
    if (cell && !cell.disabled && isMatch(question)) {
      const row = Number(cell.dataset.row);
      matchPicks[row] = Number(cell.dataset.index);
      parts.list.querySelectorAll<HTMLButtonElement>(`.qp-cell[data-row="${row}"]`).forEach((other) => {
        const on = other === cell;
        other.classList.toggle("is-picked", on);
        other.setAttribute("aria-pressed", String(on));
      });
      parts.check.disabled = !ready(question);
      persist();
      return;
    }
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".qp-option");
    if (!button || button.disabled) return;
    const position = Number(button.dataset.index);
    if (!confirms(question)) {
      picked = [position];
      reveal();
      return;
    }
    if (!needsCheck(question)) picked = [];
    picked = picked.includes(position) ? picked.filter((value) => value !== position) : [...picked, position];
    if (question.order) markOrder();
    else
      optionButtons().forEach((other) => {
        const on = picked.includes(Number(other.dataset.index));
        other.classList.toggle("is-picked", on);
        other.setAttribute("aria-pressed", String(on));
      });
    parts.check.disabled = !ready(question);
    persist();
  });

  // A picture in the task opens full size: maps and documents are unreadable at column width.
  const zoom = root.querySelector<HTMLDialogElement>("[data-qp-zoom]");
  const zoomImage = zoom?.querySelector("img");
  const openZoom = (event: Event) => {
    const image = (event.target as HTMLElement).closest("img");
    if (!image || !zoom || !zoomImage) return;
    zoomImage.src = image.currentSrc || image.src;
    zoomImage.alt = image.alt;
    zoom.showModal();
  };
  parts.media.addEventListener("click", openZoom);
  contextPart?.addEventListener("click", openZoom);
  zoom?.addEventListener("click", () => zoom.close());

  parts.check.addEventListener("click", reveal);

  parts.next.addEventListener("click", () => {
    if (index >= questions.length - 1) {
      showResult();
      return;
    }
    index += 1;
    render();
  });

  parts.again.addEventListener("click", () => options.onAgain?.());
  parts.mistakesAgain.addEventListener("click", () =>
    options.onMistakesAgain?.(answers.filter((answer) => !answer.ok).map((answer) => answer.key)),
  );

  const start = (next: PlayableQuestion[], nextSlot: QuizSlot | null) => {
    questions = next;
    slot = nextSlot;
    index = 0;
    answers = [];
    answeredPicks = [];
    done = false;
    spent = 0;
    since = null;
  };

  return {
    // A new set from the first question. With a slot, the set replaces what the slot held.
    load(next: PlayableQuestion[], nextSlot?: QuizSlot) {
      start(next, nextSlot ?? null);
      render();
    },
    // Brings back the set stored in the slot `key`, if `build` can rebuild exactly the same
    // questions from its `set`. Returns false when there is nothing to resume.
    resume(key: string, build: (set: unknown) => PlayableQuestion[] | null): boolean {
      const store = savedQuiz(key);
      const saved = store.read();
      if (!saved) return false;
      const rebuilt = build(saved.set);
      const sameSetOf = rebuilt && rebuilt.length === saved.keys.length && rebuilt.every((question, position) => question.key === saved.keys[position]);
      if (!rebuilt || !sameSetOf || saved.picks.length > rebuilt.length) {
        store.clear();
        return false;
      }
      start(rebuilt, { key, set: saved.set });
      spent = (saved.seconds ?? 0) * 1000;
      answeredPicks = saved.picks;
      answers = saved.picks.map((chosen, position) => {
        const question = rebuilt[position] as PlayableQuestion;
        index = position;
        picked = [];
        typed = [];
        matchPicks.length = 0;
        if (isOpen(question)) typed = chosen.map((value) => (typeof value === "string" ? value : ""));
        else if (isMatch(question))
          chosen.forEach((value, row) => {
            if (typeof value === "number") matchPicks[row] = value;
          });
        else picked = numbersOf(chosen);
        return answerOf(question, isRight(question));
      });
      if (saved.done && answers.length === rebuilt.length) {
        index = rebuilt.length - 1;
        showResult();
        return true;
      }
      index = Math.min(saved.index, rebuilt.length - 1, answers.length);
      render();
      const question = current();
      if (!question) return true;
      const answeredHere = saved.picks[index];
      if (answeredHere) {
        restoreChoice(question, answeredHere);
        paintReveal(question, answers[index]?.ok ?? false);
      } else if (saved.pending.length) {
        restoreChoice(question, saved.pending);
      }
      persist();
      return true;
    },
  };
};
