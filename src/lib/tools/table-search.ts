// The search box above a deck table: narrows the rows to the ones that hold what the visitor
// typed, in any column, ignoring case and accents ("ecrire" finds "écrire", "zolty" finds "żółty"). A group with no
// match and its chip hide; an empty search shows the whole table again.
export const searchKey = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ł/g, "l")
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

  const apply = () => {
    const query = searchKey(input.value);
    const shown = groups.map(({ group, chip, rows }) => {
      const matches = rows.filter(({ row, text }) => {
        const match = query === "" || text.includes(query);
        row.hidden = !match;
        return match;
      }).length;
      group.hidden = matches === 0;
      if (chip) chip.hidden = matches === 0;
      return matches;
    });
    const total = shown.reduce((sum, count) => sum + count, 0);
    empty.hidden = total > 0;
    term.textContent = input.value.trim();
  };

  input.addEventListener("input", apply);
  if (input.value) apply();
};
