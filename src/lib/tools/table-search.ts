// The search box above a deck table: narrows the rows to the ones that hold what the visitor
// typed, in any column, ignoring case and accents ("ecrire" finds "écrire", "zolty" finds "żółty"). A group with no
// match and its chip hide; an empty search shows the whole table again. With period filters
// ([data-dt-filter], the ids of their groups) one period shows at a time; typing searches the
// whole table again, and a period without a match cannot be chosen.
export const searchKey = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ł/g, "l")
    .replace(/\u00a0/g, " ")
    .trim();

export const mountTableSearch = (root: HTMLElement) => {
  const box = root.querySelector<HTMLElement>("[data-sd-search]");
  const input = box?.querySelector<HTMLInputElement>("[data-sd-search-input]");
  const empty = box?.querySelector<HTMLElement>("[data-sd-search-empty]");
  const term = box?.querySelector<HTMLElement>("[data-sd-search-term]");
  if (!input || !empty || !term) return;
  const groups = Array.from(root.querySelectorAll<HTMLElement>(".dt-group")).map((group) => ({
    group,
    chip: root.querySelector<HTMLElement>(`.dt-nav a[href="#${group.id}"]`),
    rows: Array.from(group.querySelectorAll<HTMLTableRowElement>("tbody tr")).map((row) => ({ row, text: searchKey(row.textContent ?? "") })),
  }));

  const filters = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-dt-filter]")).map((button) => ({
    button,
    ids: (button.dataset.dtFilter ?? "").split(" ").filter(Boolean),
  }));
  let chosen: string[] = [];
  const clear = box?.querySelector<HTMLButtonElement>("[data-sd-search-clear]");

  const apply = () => {
    const query = searchKey(input.value);
    const shown = groups.map(({ group, chip, rows }) => {
      const matches = rows.filter(({ row, text }) => {
        const match = query === "" || text.includes(query);
        row.hidden = !match;
        return match;
      }).length;
      group.hidden = matches === 0 || (chosen.length > 0 && !chosen.includes(group.id));
      if (chip) chip.hidden = matches === 0;
      return matches;
    });
    const total = shown.reduce((sum, count) => sum + count, 0);
    empty.hidden = total > 0;
    term.textContent = input.value.trim();
    if (clear) clear.hidden = input.value === "";
    filters.forEach(({ button, ids }) => {
      button.setAttribute("aria-pressed", String(ids.join() === chosen.join()));
      button.disabled = ids.length > 0 && !groups.some(({ group }, index) => ids.includes(group.id) && shown[index] > 0);
    });
  };

  // The filters stay on the screen while the table scrolls under them: a new choice starts it over.
  const toTop = () => {
    const table = root.querySelector<HTMLElement>("[data-dt-start]");
    if (table && table.getBoundingClientRect().top < 0) table.scrollIntoView({ block: "start" });
  };

  input.addEventListener("input", () => {
    chosen = [];
    apply();
    toTop();
  });
  clear?.addEventListener("click", () => {
    input.value = "";
    apply();
    input.focus({ preventScroll: true });
  });
  filters.forEach(({ button, ids }) =>
    button.addEventListener("click", () => {
      chosen = ids;
      apply();
      toTop();
    }),
  );
  if (input.value) apply();
};
