import { gradeRules, isRulesId } from "@site/data/tools/grades/rules";
import { savedState } from "../saved";
import { parseGrade, type Grade } from "./average";
import { answerHtml, chipsHtml, editorHtml, peekHtml, resultHtml, sharePercents, type Picked, type ViewContext } from "./calculator-view";
import type { AverageCopy } from "./copy";
import { calculatorSchema, gradesOf, initialTask, readingOf, restored, withAdded, withChanged, type TaskState } from "./state";

const all = <E extends Element = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<E>(selector)];

const setHtml = (element: Element | null, html: string) => {
  if (element && element.innerHTML !== html) element.innerHTML = html;
};

const press = (button: Element, pressed: boolean) => button.setAttribute("aria-pressed", String(pressed));

const sameRatio = (a: readonly number[], b: readonly number[]) => sharePercents(a).join() === sharePercents(b).join();

export const mountCalculator = (root: HTMLElement) => {
  const { rules: id } = root.dataset;
  const copyText = root.querySelector("[data-gc-copy]")?.textContent;
  if (!isRulesId(id) || !copyText) return;
  const { tasks, locale } = gradeRules[id];
  const copy = JSON.parse(copyText) as AverageCopy;
  const saved = savedState(`grades:${id}`, calculatorSchema);
  let state = restored(tasks, saved.read());
  let picked: Picked = null;

  const taskOf = (taskId: string) => tasks.find((task) => task.id === taskId) ?? tasks[0];
  const current = () => taskOf(state.task);
  const contextOf = (taskId: string): ViewContext => ({ task: taskOf(taskId), state: state.tasks[taskId], copy, locale });

  const drawPanel = (panel: HTMLElement) => {
    const context = contextOf(panel.dataset.gcPanel ?? "");
    const { task, state: own } = context;
    const reading = readingOf(task, own);
    all(panel, "[data-gc-chips]").forEach((list) => setHtml(list, chipsHtml(context, Number(list.dataset.gcChips), picked)));
    all(panel, "[data-gc-editor]").forEach((slot) => setHtml(slot, editorHtml(context, Number(slot.dataset.gcEditor), picked)));
    const percents = sharePercents(own.shares);
    all(panel, "[data-gc-percent]").forEach((label) => (label.textContent = `${percents[Number(label.dataset.gcPercent)]} %`));
    all(panel, "[data-gc-share]").forEach((button) => press(button, sameRatio(task.shares[Number(button.dataset.gcShare)], own.shares)));
    all<HTMLInputElement>(panel, "[data-gc-range]").forEach((range) => {
      range.value = String(percents[0]);
      range.style.setProperty("--at", `${percents[0]}%`);
    });
    all<HTMLSelectElement>(panel, "[data-gc-tendency]").forEach((select) => (select.value = String(own.tendency)));
    all<HTMLSelectElement>(panel, "[data-gc-half]").forEach((select) => (select.value = own.halfTo));
    all(panel, "[data-gc-goal]").forEach((button) => press(button, Number(button.dataset.gcGoal) === reading?.next.goal));
    all<HTMLSelectElement>(panel, "[data-gc-next-group]").forEach((select) => (select.value = String(own.nextGroup)));
    all<HTMLSelectElement>(panel, "[data-gc-next-weight]").forEach((select) => (select.value = String(own.nextWeight)));
    all(panel, "[data-gc-clear]").forEach((button) => button.toggleAttribute("disabled", own.grades?.flat().length === 0));
    setHtml(panel.querySelector("[data-gc-result]"), resultHtml(context));
    setHtml(panel.querySelector("[data-gc-peek]"), peekHtml(context));
    setHtml(panel.querySelector("[data-gc-answer]"), answerHtml(context));
    panel.querySelector("[data-gc-goal-block]")?.toggleAttribute("hidden", !reading);
  };

  const draw = () => {
    all(root, "[data-gc-tab]").forEach((tab) => press(tab, tab.dataset.gcTab === state.task));
    all(root, "[data-gc-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.gcPanel !== state.task;
      if (!panel.hidden) drawPanel(panel);
    });
  };

  const update = (change: Partial<TaskState>) => {
    state = { ...state, tasks: { ...state.tasks, [state.task]: { ...state.tasks[state.task], ...change } } };
    saved.write(state);
    draw();
  };

  const add = (group: number, grade: Grade) => {
    const next = withAdded(current(), state.tasks[state.task], group, grade);
    picked = { group, at: (next.grades?.[group].length ?? 1) - 1 };
    update(next);
  };

  const changePicked = (change: (grade: Grade) => Grade | null) => {
    if (!picked) return;
    const own = state.tasks[state.task];
    const { group, at } = picked;
    const grade = gradesOf(current(), own)[group]?.[at];
    if (!grade) return;
    const changed = change(grade);
    if (!changed) picked = null;
    update(withChanged(current(), own, group, at, changed));
    if (!changed) root.querySelector<HTMLElement>(`[data-gc-panel="${state.task}"] [data-gc-group="${group}"] [data-gc-key]`)?.focus();
  };

  const clicks: [selector: string, run: (button: HTMLElement) => void][] = [
    ["[data-gc-tab]", (button) => {
      state = { ...state, task: button.dataset.gcTab ?? state.task };
      picked = null;
      saved.write(state);
      draw();
    }],
    ["[data-gc-key]", (button) => add(Number(button.closest<HTMLElement>("[data-gc-group]")?.dataset.gcGroup), { value: Number(button.dataset.gcKey), weight: 1 })],
    ["[data-gc-chip]", (button) => {
      const [group, at] = (button.dataset.gcChip ?? "").split(":").map(Number);
      picked = picked?.group === group && picked.at === at ? null : { group, at };
      draw();
      root.querySelector<HTMLElement>(`[data-gc-panel="${state.task}"] [data-gc-chip="${group}:${at}"]`)?.focus();
    }],
    ["[data-gc-mark]", (button) => {
      const mark = button.dataset.gcMark;
      changePicked(({ value, weight }) => ({ value, weight, ...(mark === "+" || mark === "-" ? { mark } : {}) }));
      root.querySelector<HTMLElement>(`[data-gc-panel="${state.task}"] [data-gc-mark="${mark}"]`)?.focus();
    }],
    ["[data-gc-weight]", (button) => {
      const { gcWeight } = button.dataset;
      changePicked((grade) => ({ ...grade, weight: Number(gcWeight) }));
      root.querySelector<HTMLElement>(`[data-gc-panel="${state.task}"] [data-gc-weight="${gcWeight}"]`)?.focus();
    }],
    ["[data-gc-remove]", () => changePicked(() => null)],
    ["[data-gc-share]", (button) => update({ shares: [...current().shares[Number(button.dataset.gcShare)]] })],
    ["[data-gc-goal]", (button) => update({ goal: Number(button.dataset.gcGoal) })],
    ["[data-gc-clear]", () => {
      picked = null;
      update({ ...initialTask(current()), shares: state.tasks[state.task].shares, grades: current().groups.map(() => []) });
    }],
    ["[data-gc-print]", () => {
      document.documentElement.dataset.print = "grades";
      window.print();
    }],
  ];

  root.addEventListener("click", (event) => {
    const target = event.target as Element;
    clicks.some(([selector, run]) => {
      const button = target.closest<HTMLElement>(selector);
      if (button) run(button);
      return Boolean(button);
    });
  });

  root.addEventListener("input", (event) => {
    const range = (event.target as Element).closest<HTMLInputElement>("[data-gc-range]");
    if (range) update({ shares: [Number(range.value), 100 - Number(range.value)] });
  });

  root.addEventListener("change", (event) => {
    const select = event.target as HTMLSelectElement;
    if (select.matches("[data-gc-tendency]")) update({ tendency: Number(select.value) });
    if (select.matches("[data-gc-half]")) update({ halfTo: select.value === "better" ? "better" : "worse" });
    if (select.matches("[data-gc-next-group]")) update({ nextGroup: Number(select.value) });
    if (select.matches("[data-gc-next-weight]")) update({ nextWeight: Number(select.value) });
  });

  root.addEventListener("submit", (event) => {
    const form = event.target as HTMLFormElement;
    if (!form.matches("[data-gc-typed]")) return;
    event.preventDefault();
    const input = form.querySelector("input");
    const problem = form.querySelector<HTMLElement>("[data-gc-problem]");
    if (!input || !problem) return;
    const grade = parseGrade(input.value, current().scale);
    problem.hidden = grade !== null;
    input.setAttribute("aria-invalid", String(grade === null));
    if (!grade) return;
    input.value = "";
    add(Number(form.closest<HTMLElement>("[data-gc-group]")?.dataset.gcGroup), grade);
    input.focus();
  });

  window.addEventListener("afterprint", () => delete document.documentElement.dataset.print);
  draw();
  root.dataset.gcReady = "";
};
