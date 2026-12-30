import { z } from "zod";
import { gradeRules, isRulesId } from "@site/data/tools/grades/rules";
import { savedState } from "../saved";
import { OWN, keysOf, ownKeyOf, pointsHtml, rowsHtml, scoreHtml, type ConverterState } from "./converter-view";
import type { ScoreCopy } from "./copy";
import { parseNumber } from "./format";

const stateSchema = z.object({
  tab: z.string(),
  points: z.string().max(8),
  percent: z.string().max(8),
  got: z.string().max(8),
  max: z.string().max(8),
  key: z.string(),
  own: z.array(z.string().max(8)).nullable(),
});

const fields = ["points", "percent", "got", "max"] as const;
type Field = (typeof fields)[number];
const isField = (name: string | undefined): name is Field => fields.some((field) => field === name);

const all = <E extends Element = HTMLElement>(root: ParentNode, selector: string) => [...root.querySelectorAll<E>(selector)];

export const mountConverter = (root: HTMLElement) => {
  const { rules: id } = root.dataset;
  const copyText = root.querySelector("[data-gs-copy]")?.textContent;
  const startText = root.querySelector("[data-gs-start]")?.textContent;
  if (!isRulesId(id) || !copyText || !startText) return;
  const rules = gradeRules[id];
  const copy = JSON.parse(copyText) as ScoreCopy;
  const saved = savedState(`scores:${id}`, stateSchema);
  const start = JSON.parse(startText) as ConverterState;
  const tabs = all(root, "[data-gs-tab]").map((tab) => tab.dataset.gsTab);
  const before = saved.read();
  let state: ConverterState = before && tabs.includes(before.tab) ? before : start;

  const draw = () => {
    const context = { rules, copy, state };
    all(root, "[data-gs-tab]").forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.gsTab === state.tab)));
    all(root, "[data-gs-panel]").forEach((panel) => (panel.hidden = panel.dataset.gsPanel !== state.tab));
    all<HTMLInputElement>(root, "[data-gs-field]").forEach((input) => {
      const { gsField } = input.dataset;
      if (isField(gsField) && input !== document.activeElement) input.value = state[gsField];
    });
    const points = parseNumber(state.points);
    all(root, "[data-gs-points]").forEach((button) => button.setAttribute("aria-pressed", String(Number(button.dataset.gsPoints) === points)));
    all(root, "[data-gs-points-result]").forEach((slot) => (slot.innerHTML = pointsHtml(context)));
    all(root, "[data-gs-score]").forEach((slot) => (slot.innerHTML = scoreHtml(context, slot.dataset.gsScore ?? "")));
    all(root, "[data-gs-rows]").forEach((slot) => (slot.innerHTML = rowsHtml(context)));
    const mine = ownKeyOf(rules, state.own) !== null;
    all(root, "[data-gs-own-problem]").forEach((note) => (note.hidden = state.own === null || mine));
    all<HTMLInputElement>(root, "[data-gs-own]").forEach((input) => {
      if (input !== document.activeElement) input.value = state.own?.[Number(input.dataset.gsOwn)] ?? String(rules.ownKey?.from[Number(input.dataset.gsOwn)] ?? "");
    });
    all<HTMLSelectElement>(root, "[data-gs-key]").forEach((select) => {
      all<HTMLOptionElement>(select, "option").forEach((option) => {
        if (option.value === OWN) option.hidden = option.disabled = !mine;
      });
      select.value = keysOf(rules, state.own).some((key) => key.id === state.key) ? state.key : (rules.scoreKeys?.[0]?.id ?? "");
    });
  };

  const update = (change: Partial<ConverterState>) => {
    state = { ...state, ...change };
    saved.write(state);
    draw();
  };

  root.addEventListener("click", (event) => {
    const target = event.target as Element;
    const tab = target.closest<HTMLElement>("[data-gs-tab]")?.dataset.gsTab;
    const points = target.closest<HTMLElement>("[data-gs-points]")?.dataset.gsPoints;
    if (tab) update({ tab });
    if (points) update({ points });
  });

  root.addEventListener("input", (event) => {
    const input = event.target as HTMLInputElement;
    const { gsField, gsOwn } = input.dataset;
    if (isField(gsField)) update({ [gsField]: input.value });
    if (gsOwn !== undefined) {
      const own = state.own ?? (rules.ownKey?.from ?? []).map(String);
      update({ own: own.map((value, index) => (index === Number(gsOwn) ? input.value : value)), key: OWN });
    }
  });

  root.addEventListener("change", (event) => {
    const select = event.target as HTMLSelectElement;
    if (select.matches("[data-gs-key]")) update({ key: select.value });
  });

  draw();
  root.dataset.gsReady = "";
};
