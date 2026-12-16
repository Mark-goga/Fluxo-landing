// The chemical elements deck: src/data/decks/nmt-chemistry-elements.json.
// The elements are our list: the first twenty and the metals and non-metals a school course
// names. Each card is checked twice against the Ukrainian Wikipedia: the row of "Список
// хімічних елементів" gives the number, the symbol and the article, and the article's opening
// gives the element's name by ДСТУ 2439:2018 ("Залізо, ферум"), which is the name the NMT uses.
// Where the opening keeps only the older name ("Азот", "Мідь, кyпрум" with a Latin y), the name
// must be in the renaming list of "Реформа української хімічної термінології" ("азот → Нітроген").
// Run: npx tsx scripts/decks/chemistry-elements.ts
import { lead, names, Problems } from "./checks";
import { pageUrl, plain, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";
const LIST = "Список хімічних елементів";
const REFORM = "Реформа української хімічної термінології";

// symbol and the element's name; the simple substance is the article's title.
type Element = [symbol: string, name: string];

const GROUPS: { key: string; title: string; items: Element[] }[] = [
  {
    key: "first-twenty",
    title: "Елементи № 1–20",
    items: [
      ["H", "Гідроген"],
      ["He", "Гелій"],
      ["Li", "Літій"],
      ["Be", "Берилій"],
      ["B", "Бор"],
      ["C", "Карбон"],
      ["N", "Нітроген"],
      ["O", "Оксиген"],
      ["F", "Флуор"],
      ["Ne", "Неон"],
      ["Na", "Натрій"],
      ["Mg", "Магній"],
      ["Al", "Алюміній"],
      ["Si", "Силіцій"],
      ["P", "Фосфор"],
      ["S", "Сульфур"],
      ["Cl", "Хлор"],
      ["Ar", "Аргон"],
      ["K", "Калій"],
      ["Ca", "Кальцій"],
    ],
  },
  {
    key: "beyond-twenty",
    title: "Інші елементи шкільного курсу",
    items: [
      ["Cr", "Хром"],
      ["Mn", "Манган"],
      ["Fe", "Ферум"],
      ["Cu", "Купрум"],
      ["Zn", "Цинк"],
      ["Br", "Бром"],
      ["Ag", "Аргентум"],
      ["Sn", "Станум"],
      ["I", "Йод"],
      ["Ba", "Барій"],
      ["Au", "Аурум"],
      ["Hg", "Меркурій"],
      ["Pb", "Плюмбум"],
    ],
  },
];

type Row = { number: number; article: string; symbol: string };

// "|26||[[Залізо]]||Fe||4, 8||…" -> number, article and symbol.
const rowsOf = (text: string): Row[] =>
  text
    .split("\n|-")
    .map((row) => row.replace(/^[^\n]*\n\|/, "").split("||"))
    .map(([number = "", name = "", symbol = ""]) => ({
      number: Number(number.trim()),
      article: (name.match(/\[\[([^\]|]+)/)?.[1] ?? "").trim(),
      symbol: symbol.trim(),
    }))
    .filter((row) => Number.isInteger(row.number) && row.number > 0 && row.article && /^[A-Z][a-z]?$/.test(row.symbol));

// "[[азот]] → Нітроген, [[Манган|марганець]] → Манган" -> both the linked article and the shown
// word lead to the new name.
const renamesOf = (text: string): Map<string, string> =>
  new Map(
    [...text.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]\s*→\s*([А-ЯҐЄІЇ][а-яґєії']+)/g)].flatMap(([, target = "", shown = "", name = ""]) => [
      [plain(target), plain(name)],
      [plain(shown || target), plain(name)],
    ]),
  );

const run = async () => {
  const problems = new Problems();
  const rows = rowsOf(await wikitext(SITE, LIST));
  problems.check(rows.length >= 100, `${LIST}: read only ${rows.length} rows`);
  const renames = renamesOf(await wikitext(SITE, REFORM));
  problems.check(renames.size >= 15, `${REFORM}: read only ${renames.size} renames`);

  const topics: BuiltTopic[] = await Promise.all(
    GROUPS.map(async (group) => {
      const items = await Promise.all(
        group.items.map(async ([symbol, name]) => {
          const row = rows.find((candidate) => candidate.symbol === symbol);
          if (!problems.check(row !== undefined, `${symbol}: no row in the list`) || !row) return { key: kebabSymbol(symbol), front: symbol, back: name };
          const opening = lead(await wikitext(SITE, row.article));
          problems.check(opening.length > 0, `${symbol}: no article "${row.article}"`);
          problems.check(names(opening, name) || renames.get(plain(row.article)) === plain(name), `${symbol}: neither "${row.article}" nor the reform names it "${name}"`);
          const substance = plain(row.article) === plain(name) ? "" : ` · проста речовина — ${plain(row.article)}`;
          return { key: kebabSymbol(symbol), front: symbol, back: name, extra: `№ ${row.number}${substance}` };
        }),
      );
      return { key: group.key, title: group.title, range: `${items.length} елементів`, items };
    }),
  );
  problems.stopIfAny("nmt-chemistry-elements");
  writeDeck({
    slug: "nmt-chemistry-elements",
    subject: "chemistry",
    kind: "pair",
    title: "Хімічні елементи: символ і назва",
    source: { label: "Українська Вікіпедія: «Список хімічних елементів» і статті елементів і «Реформа української хімічної термінології» (назви за ДСТУ 2439)", url: pageUrl(SITE, LIST) },
    topics,
  });
};

const kebabSymbol = (symbol: string) => `el-${symbol.toLowerCase()}`;

await run();
