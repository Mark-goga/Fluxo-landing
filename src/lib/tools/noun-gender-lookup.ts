// The search field at the top of the noun gender page. The answers are already on the page, in the
// list by rule (NounGenderList); the field shows the one the visitor asks about.
import { searchKey } from "./table-search";

const SUGGESTIONS = 6;

// "рід кенгуру" and "далека путь" hold a whole word of the deck; "кен" is the start of one.
export const findNouns = (query: string, words: string[]): string[] => {
  const tokens = searchKey(query).split(/[^\p{L}]+/u).filter(Boolean);
  const whole = words.filter((word) => tokens.includes(searchKey(word)));
  const last = tokens.at(-1);
  if (whole.length > 0 || !last) return whole;
  return words.filter((word) => searchKey(word).startsWith(last));
};

export const mountNounLookup = (root: HTMLElement) => {
  const part = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-ng="${name}"]`);
  const input = part<HTMLInputElement>("input");
  const answer = part("answer");
  const sentence = part("sentence");
  const rule = part("rule");
  const more = part<HTMLAnchorElement>("more");
  const missing = part("missing");
  const term = part("term");
  const dictionary = part<HTMLAnchorElement>("dictionary");
  const chips = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-ng-word]"));
  const rows = new Map(Array.from(document.querySelectorAll<HTMLElement>("[data-ng-answer]")).map((row) => [row.dataset.ngAnswer ?? "", row]));
  if (!input || !answer || !sentence || !rule || !more || !missing || !term || !dictionary) return;
  const words = [...rows.keys()];
  const popular = chips.map((chip) => chip.dataset.ngWord ?? "");

  const suggest = (list: string[], chosen?: string) =>
    chips.forEach((chip, index) => {
      const word = list[index];
      chip.hidden = !word;
      chip.dataset.ngWord = word ?? "";
      chip.textContent = word ?? "";
      chip.setAttribute("aria-pressed", String(word !== undefined && word === chosen));
    });

  const show = (word: string) => {
    const row = rows.get(word);
    if (!row) return;
    sentence.innerHTML = row.innerHTML;
    rule.textContent = row.closest("[data-ng-group]")?.querySelector("[data-ng-rule]")?.textContent ?? "";
    more.href = `#${row.id}`;
  };

  const search = () => {
    const query = input.value.trim();
    const found = findNouns(query, words);
    const none = query !== "" && found.length === 0;
    answer.hidden = none;
    missing.hidden = !none;
    term.textContent = query;
    dictionary.href = `${dictionary.dataset.search}${encodeURIComponent(query)}`;
    const [first] = found;
    if (first) show(first);
    suggest(found.length > 1 ? found.slice(0, SUGGESTIONS) : popular, first);
  };

  input.addEventListener("input", search);
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      input.value = chip.dataset.ngWord ?? "";
      search();
    }),
  );
  if (input.value) search();
};
