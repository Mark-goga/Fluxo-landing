// The chemistry trivial names deck: src/data/decks/nmt-chemistry-names.json.
// The substances are our list (the trivial names a school course and the NMT use). Each card is
// checked against the Ukrainian Wikipedia: the trivial name must lead to the substance's article
// (directly or by redirect) or name it, and give a formula with the same atoms. The systematic
// name follows the Ukrainian school nomenclature ("натрій хлорид"), which the articles mostly
// write the older way ("хлорид натрію"), so it is not matched word for word.
// Run: npx tsx scripts/decks/chemistry-names.ts
import { pageUrl, redirectOf, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";

// trivial name, formula, systematic name, and the article to read when the trivial name is not a
// page of its own.
type Substance = [trivial: string, formula: string, systematic: string, article?: string];

const GROUPS: { key: string; title: string; items: Substance[] }[] = [
  {
    key: "salts",
    title: "Солі та їхні кристалогідрати",
    items: [
      ["Кухонна сіль", "NaCl", "натрій хлорид"],
      ["Питна сода", "NaHCO3", "натрій гідрогенкарбонат"],
      ["Кальцинована сода", "Na2CO3", "натрій карбонат"],
      ["Поташ", "K2CO3", "калій карбонат", "Карбонат калію"],
      ["Крейда", "CaCO3", "кальцій карбонат", "Карбонат кальцію"],
      ["Чилійська селітра", "NaNO3", "натрій нітрат"],
      ["Калійна селітра", "KNO3", "калій нітрат"],
      ["Аміачна селітра", "NH4NO3", "амоній нітрат"],
      ["Нашатир", "NH4Cl", "амоній хлорид", "Хлорид амонію"],
      ["Бертолетова сіль", "KClO3", "калій хлорат"],
      ["Марганцівка", "KMnO4", "калій перманганат"],
      ["Мідний купорос", "CuSO4·5H2O", "купрум(II) сульфат пентагідрат", "Мідний купорос"],
      ["Залізний купорос", "FeSO4·7H2O", "ферум(II) сульфат гептагідрат", "Залізний купорос"],
      ["Гіпс", "CaSO4·2H2O", "кальцій сульфат дигідрат"],
      ["Глауберова сіль", "Na2SO4·10H2O", "натрій сульфат декагідрат", "Сульфат натрію"],
    ],
  },
  {
    key: "oxides-bases",
    title: "Оксиди, основи, гази",
    items: [
      ["Негашене вапно", "CaO", "кальцій оксид"],
      ["Гашене вапно", "Ca(OH)2", "кальцій гідроксид"],
      ["Їдкий натр", "NaOH", "натрій гідроксид"],
      ["Їдке калі", "KOH", "калій гідроксид"],
      ["Вуглекислий газ", "CO2", "карбон(IV) оксид"],
      ["Чадний газ", "CO", "карбон(II) оксид"],
      ["Звеселяючий газ", "N2O", "нітроген(I) оксид", "Оксид азоту(I)"],
      ["Кремнезем", "SiO2", "силіцій(IV) оксид"],
      ["Корунд", "Al2O3", "алюміній оксид"],
      ["Сірководень", "H2S", "гідроген сульфід"],
    ],
  },
  {
    key: "organic",
    title: "Органічні речовини",
    items: [
      ["Болотний газ", "CH4", "метан", "Метан"],
      ["Винний спирт", "C2H5OH", "етанол"],
      ["Деревний спирт", "CH3OH", "метанол"],
      ["Оцтова кислота", "CH3COOH", "етанова кислота"],
      ["Мурашина кислота", "HCOOH", "метанова кислота"],
      ["Гліцерин", "C3H5(OH)3", "пропан-1,2,3-тріол"],
      ["Карболова кислота", "C6H5OH", "фенол"],
      ["Сечовина", "CO(NH2)2", "карбамід"],
      ["Етиленгліколь", "C2H4(OH)2", "етан-1,2-діол"],
    ],
  },
];

// Formulas are compared by their atoms, so "C3H5(OH)3" matches the article's "C3H8O3" and
// "Са(ОН)2" typed with Cyrillic letters matches "Ca(OH)2". Links, tags and templates are dropped
// first: "[[натрій|Na]][[Водень|H]]…" reads as "NaH…".
const LOOKALIKE: Record<string, string> = { А: "A", В: "B", С: "C", Е: "E", Н: "H", К: "K", М: "M", О: "O", Р: "P", Т: "T", Х: "X", а: "a", с: "c", е: "e", о: "o", р: "p", х: "x" };
const flatten = (text: string) =>
  text
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/\{\{sub\|([^}]*)\}\}/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (digit) => String("₀₁₂₃₄₅₆₇₈₉".indexOf(digit)))
    .replace(/[•⋅∙×*]/g, "·");

type Atoms = Map<string, number>;
const atoms = (formula: string): Atoms | undefined => {
  const total: Atoms = new Map();
  const ok = formula.split("·").every((part) => {
    const [, factor = "1", body = ""] = part.match(/^(\d*)(.*)$/) ?? [];
    const stack: Atoms[] = [new Map()];
    const tokens = body.match(/[A-Z][a-z]?|\d+|[()]/g) ?? [];
    if (tokens.join("") !== body) return false;
    let last: Atoms | string | undefined;
    tokens.forEach((token) => {
      const top = stack.at(-1) ?? new Map();
      if (token === "(") stack.push(new Map());
      else if (token === ")") {
        last = stack.pop();
      } else if (/^\d+$/.test(token)) {
        const times = Number(token) - 1;
        if (typeof last === "string") top.set(last, (top.get(last) ?? 0) + times);
        else if (last) last.forEach((count, atom) => top.set(atom, (top.get(atom) ?? 0) + count * times));
        last = undefined;
        return;
      } else {
        top.set(token, (top.get(token) ?? 0) + 1);
        last = token;
        return;
      }
      if (token === ")" && last && typeof last !== "string") {
        const group = last;
        const outer = stack.at(-1) ?? new Map();
        group.forEach((count, atom) => outer.set(atom, (outer.get(atom) ?? 0) + count));
      }
    });
    (stack[0] ?? new Map()).forEach((count, atom) => total.set(atom, (total.get(atom) ?? 0) + count * Number(factor || "1")));
    return stack.length === 1;
  });
  return ok ? total : undefined;
};
const sameAtoms = (a: Atoms, b: Atoms) => a.size === b.size && [...a].every(([atom, count]) => b.get(atom) === count);

// Every formula-looking token of an article, with Cyrillic look-alikes read as Latin.
const formulasIn = (text: string): Atoms[] =>
  [...flatten(text).replace(/[АВСЕНКМОРТХасеорх]/g, (char) => LOOKALIKE[char] ?? char).matchAll(/(?:\d*[A-Z(][A-Za-z0-9()]*)(?:·\d*[A-Z(][A-Za-z0-9()]*)*/g)]
    .map((match) => atoms(match[0]))
    .filter((found): found is Atoms => found !== undefined);
const words = (text: string) => flatten(text).toLowerCase().replace(/[̀́]/g, "").replace(/[’ʼ']/g, "'").replace(/\s+/g, " ");

const run = async () => {
  const problems: string[] = [];
  const topics: BuiltTopic[] = [];
  for (const group of GROUPS) {
    const items: BuiltTopic["items"] = [];
    for (const [trivial, formula, systematic, article] of group.items) {
      const text = await wikitext(SITE, article ?? trivial);
      if (!text) problems.push(`${trivial}: no article`);
      const wanted = atoms(formula);
      if (!wanted || !formulasIn(text).some((found) => sameAtoms(found, wanted))) problems.push(`${trivial}: formula ${formula} not in the article`);
      const named = words(text).includes(trivial.toLowerCase()) || (!article && (await redirectOf(SITE, trivial))) !== "";
      if (!named) problems.push(`${trivial}: the article does not name it`);
      items.push({ key: `${group.key}-${items.length + 1}`, front: trivial, back: formula.replace(/(\d+)/g, (digits, _, offset, whole) => (/[A-Za-z)]/.test(whole[offset - 1] ?? "") ? [...digits].map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("") : digits)), extra: systematic });
    }
    topics.push({ key: group.key, title: group.title, range: `${items.length} речовин`, items });
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  writeDeck({
    slug: "nmt-chemistry-names",
    subject: "chemistry",
    kind: "pair",
    title: "Тривіальні назви хімічних речовин",
    source: { label: "Українська Вікіпедія: статті речовин (формула і систематична назва)", url: pageUrl(SITE, "Хімічна номенклатура") },
    topics,
  });
};

await run();
