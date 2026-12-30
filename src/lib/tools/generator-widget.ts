// The generator widget on tool pages (plans/fluxo-feature-pages §3.2): paste text, get a quiz
// or flashcards made by the same prompts as the app, practise them right here, then save the
// result into Fluxo through the web app's /open/<code> screen (the widget works without
// it too). "Save" asks the page's sign-in dialog
// (landing-kit WebAppAuthDialog) first: it signs a new visitor in here and sends one the web app
// already knows straight to the code. Every request sends the text that is
// in the box at that moment (generator-state.ts); "Clear" drops the result with the text. The
// pasted text never reaches analytics: events carry only the kind, a length bucket and the
// failure code. The pasted text, the last result and the progress in it stay in this browser's
// localStorage, so a reload keeps the work.
import { z } from "zod";
import { toolGenerateControllerGenerateResponse } from "@site/api/tools/fluxo-tools.zod";
import { appPathOf, requestWebAppEntry } from "@kit/lib/web-app-auth";
import { mountCards } from "./card-player";
import { saveEntry } from "@site/lib/catalog/open-link";
import { checkInput, requestFor, resultPath, resultUrl } from "./generator-state";
import { resultCards, resultQuestions, type GeneratorResult } from "./generator-result";
import { mountQuiz, type QuizLabels } from "./quiz-player";
import { ownWheel } from "./own-wheel";
import { savedState } from "./saved";
import { usedLabel } from "./tag-label";
import { generateTool, ToolRequestError, type GeneratedTool, type ToolFailure, type ToolKind } from "./tools-api";
import { createTurnstile } from "@kit/lib/turnstile";

const copySchema = z.object({
  placeholder: z.object({ quiz: z.string(), flashcards: z.string() }),
  submit: z.object({ quiz: z.string(), flashcards: z.string() }),
  generating: z.string(),
  sample: z.string(),
  sampleText: z.string(),
  ready: z.string(),
  readyText: z.string(),
  cardHint: z.string(),
  used: z.string(),
  quota: z.string(),
  quotaLeft: z.string(),
  quotaEmpty: z.string(),
  tooShortHint: z.string(),
  signInCta: z.string(),
  failures: z.record(z.string(), z.string()),
  quizLabels: z.record(z.string(), z.string()),
});

type WidgetCopy = z.infer<typeof copySchema>;

const questionSchema = z.object({
  type: z.enum(["single", "multiple", "trueFalse"]),
  question: z.string(),
  options: z.array(z.string()),
  correct: z.array(z.number()),
  explanation: z.string(),
});

const sampleSchema = z.object({
  text: z.string(),
  quiz: z.object({ questions: z.array(questionSchema) }),
  flashcards: z.object({ cards: z.array(z.object({ front: z.string(), back: z.string() })) }),
});

type Result = GeneratorResult;

const kindSchema = z.enum(["quiz", "flashcards"]);

const savedWorkSchema = z.object({
  text: z.string(),
  kind: kindSchema,
  tab: kindSchema,
  response: toolGenerateControllerGenerateResponse.nullable(),
});

// The free generations are counted per day by the server; the page remembers the last count it
// was told and drops it the next day.
const usageSchema = z.object({ day: z.string(), used: z.number(), limit: z.number() });

const TOAST_MS = 7000;

const today = () => new Date().toDateString();

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const track = (event: string, params: Record<string, string | number>) => window.gtag?.("event", event, params);

const lengthBucket = (length: number) => (length < 500 ? "short" : length < 2000 ? "medium" : "long");

const part = <T extends HTMLElement>(root: HTMLElement, name: string): T => {
  const element = root.querySelector<T>(`[data-gt="${name}"]`);
  if (!element) throw new Error(`generator part "${name}" is missing`);
  return element;
};

export const mountGenerator = (root: HTMLElement) => {
  const data = root.dataset;
  const copy: WidgetCopy = copySchema.parse(JSON.parse(data.copy ?? "{}"));
  const sample = sampleSchema.parse(JSON.parse(data.sample ?? "{}"));
  const maxChars = Number(data.limit);
  const freeLimit = Number(data.freeLimit);
  const apiBase = data.api ?? "";
  const page = data.page ?? "";
  const locale = data.locale ?? "en";
  const appUrl = data.appUrl ?? "";
  const numberFormat = new Intl.NumberFormat(data.numberLocale);

  const parts = {
    text: part<HTMLTextAreaElement>(root, "text"),
    count: part(root, "count"),
    clear: part<HTMLButtonElement>(root, "clear"),
    submit: part<HTMLButtonElement>(root, "submit"),
    submitLabel: part(root, "submit-label"),
    hint: part(root, "hint"),
    failure: part(root, "failure"),
    failureText: part(root, "failure-text"),
    failureCta: part<HTMLAnchorElement>(root, "failure-cta"),
    failureClose: part<HTMLButtonElement>(root, "failure-close"),
    resultLabel: part(root, "result-label"),
    resultText: part(root, "result-text"),
    save: part(root, "save"),
    // The button under the result and the one in the page's banner save the same thing.
    saveLinks: [
      ...root.querySelectorAll<HTMLAnchorElement>('[data-gt="save-link"]'),
      ...document.querySelectorAll<HTMLAnchorElement>("[data-save-result]"),
    ],
    used: part(root, "used"),
    quota: part(root, "quota"),
    again: part<HTMLButtonElement>(root, "again"),
    captcha: part(root, "captcha"),
  };
  const kindButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-gt-kind]"));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-gt-tab]"));
  const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-gt-panel]"));
  const makeButtons = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-gt-make]"));
  const quizRoot = root.querySelector<HTMLElement>("[data-quiz-player]");
  const cardsRoot = root.querySelector<HTMLElement>("[data-card-player]");
  if (!quizRoot || !cardsRoot) return;

  const turnstile = createTurnstile(data.siteKey ?? "", parts.captcha);
  let kind: ToolKind = data.defaultKind === "quiz" ? "quiz" : "flashcards";
  let tab: ToolKind = kind;
  let result: Result = sample;
  let resultKey = "sample";
  let draft: GeneratedTool | null = null;
  let busy = false;

  const savedWork = savedState(`generator:${page}`, savedWorkSchema);
  const savedUsage = savedState("generator-usage", usageSchema);
  const quizSlot = () => `generator:${page}:${resultKey}`;
  const persist = () => savedWork.write({ text: parts.text.value, kind, tab, response: draft });


  const quiz = mountQuiz(quizRoot, {
    confirm: true,
    labels: copy.quizLabels as QuizLabels,
    letters: Array.from(data.letters ?? "ABCDE"),
    onAgain: () => quiz.load(resultQuestions(result, resultKey), { key: quizSlot() }),
    onMistakesAgain: (keys) =>
      quiz.load(
        resultQuestions(result, resultKey).filter((question) => keys.includes(question.key)),
        { key: quizSlot(), set: keys },
      ),
  });
  const cards = mountCards(cardsRoot, { save: `generator:${page}` });

  const setSaveHref = (href: string) => {
    parts.saveLinks.forEach((link) => {
      link.href = href;
    });
  };

  const showTab = (next: ToolKind) => {
    tab = next;
    tabs.forEach((button) => button.setAttribute("aria-selected", String(button.dataset.gtTab === next)));
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.gtPanel !== next;
      const filled = next === "quiz" ? Boolean(result.quiz) : Boolean(result.flashcards);
      panel.dataset.filled = String(filled);
    });
    if (draft) setSaveHref(resultUrl(appUrl, draft.code, page));
    persist();
  };

  const renderResult = () => {
    if (result.quiz) {
      const questions = resultQuestions(result, resultKey);
      const resumed = quiz.resume(quizSlot(), (set) => {
        const only = z.array(z.string()).safeParse(set);
        return only.success ? questions.filter((question) => only.data.includes(question.key)) : questions;
      });
      if (!resumed) quiz.load(questions, { key: quizSlot() });
    }
    if (result.flashcards) cards.load(resultCards(result, resultKey, copy.cardHint), resultKey);
    tabs.forEach((button) => {
      const count = button.querySelector("small");
      const value = button.dataset.gtTab === "quiz" ? result.quiz?.questions.length : result.flashcards?.cards.length;
      if (count) count.textContent = value ? String(value) : "+";
    });
  };

  const setKind = (next: ToolKind) => {
    kind = next;
    kindButtons.forEach((button) => button.setAttribute("aria-checked", String(button.dataset.gtKind === next)));
    parts.submitLabel.textContent = copy.submit[next];
    parts.text.placeholder = copy.placeholder[next];
    persist();
  };

  const refreshInput = (pointAtBox = false) => {
    const length = parts.text.value.length;
    parts.count.textContent = numberFormat.format(length);
    const input = checkInput(parts.text.value, maxChars);
    root.dataset.over = String(input.tooLong);
    parts.submit.disabled = busy || !input.ready;
    parts.clear.hidden = length === 0 && !draft;
    ownWheel(parts.text);
    parts.hint.hidden = !input.tooShort || (length === 0 && !pointAtBox);
  };

  const showHeading = (state: "sample" | "ready") => {
    parts.resultLabel.textContent = copy[state];
    parts.resultText.textContent = state === "ready" ? copy.readyText : copy.sampleText;
  };

  const showSample = () => {
    draft = null;
    result = sample;
    resultKey = "sample";
    root.dataset.state = "idle";
    showHeading("sample");
    parts.save.hidden = true;
    setSaveHref(appUrl);
    showFailure(null);
  };

  // A toast with a button to press stays until it is closed; the rest leave on their own, but
  // not while the pointer or the focus is on them.
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  const hideToastLater = () => {
    clearTimeout(toastTimer);
    if (!parts.failureCta.hidden) return;
    toastTimer = setTimeout(() => {
      if (parts.failure.matches(":hover, :focus-within")) hideToastLater();
      else parts.failure.hidden = true;
    }, TOAST_MS);
  };

  const showFailure = (failure: ToolFailure | null) => {
    clearTimeout(toastTimer);
    parts.failure.hidden = failure === null;
    if (failure === null) return;
    parts.failureText.textContent = copy.failures[failure] ?? copy.failures.generic ?? "";
    parts.failureCta.hidden = failure !== "limit" && failure !== "busy";
    hideToastLater();
  };

  const showUsed = (used: number, limit: number) => {
    parts.used.textContent = usedLabel(copy.used, used, limit);
  };

  const rememberUsed = (used: number, limit: number) => {
    savedUsage.write({ day: today(), used, limit });
    showUsed(used, limit);
  };

  const showQuota = (used: number, limit: number) => {
    const left = Math.max(0, limit - used);
    parts.quota.textContent =
      left === 0 ? copy.quotaEmpty : `${copy.quota.replace("{limit}", String(limit))} ${copy.quotaLeft.replace("{left}", String(left))}`;
  };

  const generate = async (wanted: ToolKind, text: string) => {
    if (busy) return;
    busy = true;
    root.dataset.state = "loading";
    parts.submitLabel.textContent = copy.generating;
    showFailure(null);
    refreshInput();
    track("tool_generate", { page, kind: wanted, length: lengthBucket(text.length) });
    try {
      const token = await turnstile.token().catch(() => {
        throw new ToolRequestError("captcha");
      });
      const response = await generateTool(apiBase, {
        text,
        kind: wanted,
        locale: navigator.language || locale,
        appLocale: locale,
        page,
        turnstileToken: token,
      });
      draft = response;
      result = response;
      resultKey = response.code;
      root.dataset.state = "result";
      showHeading("ready");
      parts.save.hidden = false;
      rememberUsed(response.usage.used, response.usage.limit);
      showQuota(response.usage.used, response.usage.limit);
      renderResult();
      showTab(response.kind);
      track("tool_result", { page, kind: response.kind });
      root.querySelector<HTMLElement>("[data-gt-result]")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      const failure = error instanceof ToolRequestError ? error.failure : "generic";
      root.dataset.state = draft ? "result" : "idle";
      if (failure === "limit") rememberUsed(freeLimit, freeLimit);
      showFailure(failure);
      track("tool_error", { page, kind: wanted, code: failure });
    } finally {
      busy = false;
      setKind(kind);
      refreshInput();
    }
  };

  parts.text.addEventListener("focus", () => turnstile.warm(), { once: true });
  parts.text.addEventListener("input", () => {
    refreshInput();
    persist();
  });
  parts.clear.addEventListener("click", () => {
    parts.text.value = "";
    showSample();
    renderResult();
    showTab(kind);
    refreshInput();
    savedWork.clear();
    parts.text.focus();
  });
  kindButtons.forEach((button) => button.addEventListener("click", () => setKind(button.dataset.gtKind === "quiz" ? "quiz" : "flashcards")));
  tabs.forEach((button) => button.addEventListener("click", () => showTab(button.dataset.gtTab === "quiz" ? "quiz" : "flashcards")));
  makeButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const wanted = button.dataset.gtMake === "quiz" ? "quiz" : "flashcards";
      const request = requestFor(wanted, parts.text.value, maxChars);
      if (!request) {
        setKind(wanted);
        refreshInput(true);
        parts.text.focus();
        parts.text.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      void generate(request.kind, request.text);
    }),
  );
  parts.submit.addEventListener("click", () => void generate(kind, parts.text.value));
  parts.again.addEventListener("click", () => {
    parts.text.focus();
    parts.text.select();
    parts.text.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  parts.saveLinks.forEach((link) =>
    link.addEventListener("click", (event) => {
      track("tool_save_click", { page, kind: tab });
      if (!draft) return;
      if (requestWebAppEntry(saveEntry(resultPath(draft.code, page), "tool-save"))) event.preventDefault();
    }),
  );
  parts.failureClose.addEventListener("click", () => showFailure(null));
  parts.failureCta.addEventListener("click", (event) => {
    const entry = { mode: "signIn", next: appPathOf(parts.failureCta.href), from: "tool-limit" } as const;
    if (requestWebAppEntry(entry)) event.preventDefault();
  });

  parts.failureCta.href = new URL("/", appUrl).href;
  parts.failureCta.textContent = copy.signInCta;
  showHeading("sample");
  root.dataset.state = "idle";
  const saved = savedWork.read();
  if (saved) {
    parts.text.value = saved.text;
    kind = saved.kind;
    tab = saved.tab;
    if (saved.response) {
      draft = saved.response;
      result = saved.response;
      resultKey = saved.response.code;
      root.dataset.state = "result";
      showHeading("ready");
      parts.save.hidden = false;
      showQuota(saved.response.usage.used, saved.response.usage.limit);
    }
  }
  const usage = savedUsage.read();
  if (usage?.day === today()) showUsed(usage.used, usage.limit);
  setKind(kind);
  renderResult();
  showTab(saved ? tab : kind);
  refreshInput();
};
