// The physics units deck: src/data/decks/nmt-physics-units.json.
// The seven base units and the derived units with their own names are read from the tables of
// the Ukrainian Wikipedia article on the SI (name, symbol, quantity, expression in base units).
// The units without a name of their own (м/с, Дж/(кг·К)…) are our list; each is checked by
// dimensions against the formula that defines its quantity, built only from quantities whose
// units the article gives. Run: npx tsx scripts/decks/physics-units.ts
import { pageUrl, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";
const ARTICLE = "Міжнародна система одиниць";
const BASE = ["м", "кг", "с", "А", "К", "моль", "кд"] as const;
type Dims = Record<string, number>;

// Named derived units the NMT physics program uses; the rest of the article's table (катал,
// люмен, люкс…) is outside it.
const NAMED = ["радіан", "герц", "ньютон", "паскаль", "джоуль", "ват", "кулон", "вольт", "фарад", "ом", "вебер", "тесла", "генрі", "бекерель", "грей"];

// Units without a name: quantity, unit, and the defining formula over the article's quantities
// ("*" multiplies, "/" divides, "^" raises).
const COMPOUND: [string, string, string][] = [
  ["Площа", "м²", "довжина^2"],
  ["Об'єм", "м³", "довжина^3"],
  ["Швидкість", "м/с", "довжина / час"],
  ["Прискорення", "м/с²", "довжина / час^2"],
  ["Кутова швидкість", "рад/с", "плоский кут / час"],
  ["Імпульс тіла", "кг·м/с", "маса * довжина / час"],
  ["Густина", "кг/м³", "маса / довжина^3"],
  ["Момент сили", "Н·м", "сила * довжина"],
  ["Жорсткість пружини", "Н/м", "сила / довжина"],
  ["Поверхневий натяг", "Н/м", "сила / довжина"],
  ["Молярна маса", "кг/моль", "маса / кількість речовини"],
  ["Питома теплоємність", "Дж/(кг·К)", "енергія / маса / термодинамічна температура"],
  ["Питома теплота плавлення", "Дж/кг", "енергія / маса"],
  ["Питома теплота згоряння палива", "Дж/кг", "енергія / маса"],
  ["Напруженість електричного поля", "В/м", "сила / електричний заряд"],
  ["Питомий опір провідника", "Ом·м", "електричний опір * довжина"],
];

const SUPER: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };
const strip = (text: string) =>
  text
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/style="[^"]*"\s*\|/g, "")
    .trim();
const add = (a: Dims, b: Dims, sign = 1): Dims => {
  const out = { ...a };
  Object.entries(b).forEach(([key, value]) => {
    out[key] = (out[key] ?? 0) + sign * value;
  });
  return Object.fromEntries(Object.entries(out).filter(([, value]) => value !== 0));
};
const same = (a: Dims, b: Dims) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

// "м<sup>−1</sup>·кг·с<sup>−2</sup>" or "Дж/(кг·К)" -> dimensions, through the known symbols.
const unitDims = (text: string, symbols: Map<string, Dims>): Dims | undefined => {
  const plainText = text
    .replace(/<sup>([^<]*)<\/sup>/g, (_, power: string) => `^${power.replace(/[−–]\s*/g, "-")}`)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (power) => `^${[...power].map((char) => SUPER[char]).join("")}`)
    .replace(/[()]/g, "");
  const [top = "", bottom = ""] = plainText.split("/");
  const part = (side: string): Dims | undefined =>
    side
      .split("·")
      .map((token) => token.trim())
      .filter(Boolean)
      .reduce<Dims | undefined>((dims, token) => {
        const [symbol = "", power = "1"] = token.split("^");
        const unit = symbols.get(symbol.trim());
        if (!dims || !unit) return undefined;
        return Object.entries(unit).reduce((acc, [key, value]) => add(acc, { [key]: value * Number(power) }), dims);
      }, {});
  const up = part(top);
  const down = bottom ? part(bottom) : {};
  return up && down ? add(up, down, -1) : undefined;
};

const run = async () => {
  const text = await wikitext(SITE, ARTICLE);
  const rows = text.split("\n|-").map((row) => row.replace(/^\n\|\s*/, "").split("||").map(strip));
  const symbols = new Map<string, Dims>(BASE.map((symbol) => [symbol, { [symbol]: 1 }]));
  const quantities = new Map<string, Dims>();
  const problems: string[] = [];

  const base = BASE.map((symbol) => {
    const row = rows.find((cells) => cells[2]?.split("|").at(-1)?.trim() === symbol && cells.length >= 5);
    if (!row) problems.push(`base ${symbol}: no row`);
    const name = row?.[0] ?? "";
    const quantity = (row?.[4] ?? "").trim();
    quantities.set(quantity, { [symbol]: 1 });
    return { name, symbol, quantity, expression: "" };
  });

  const named = NAMED.map((name) => {
    const row = rows.find((cells) => cells[0] === name);
    if (!row) {
      problems.push(`${name}: no row`);
      return { name, symbol: "", quantity: "", expression: "" };
    }
    const symbol = row[2] ?? "";
    const expression = row[6] ?? "";
    const dims = unitDims(expression, symbols);
    if (!dims) problems.push(`${name}: cannot read "${expression}"`);
    symbols.set(symbol, dims ?? {});
    row[4]?.split(",").forEach((quantity) => quantities.set(quantity.trim(), dims ?? {}));
    return { name, symbol, quantity: row[4] ?? "", expression };
  });

  const formulaDims = (formula: string): Dims | undefined =>
    formula
      .split(/\s*([*/])\s*/)
      .reduce<{ dims?: Dims; sign: number }>(
        (state, token) => {
          if (token === "*") return { ...state, sign: 1 };
          if (token === "/") return { ...state, sign: -1 };
          const [name = "", power = "1"] = token.split("^");
          const dims = quantities.get(name.trim());
          if (!state.dims || !dims) return { sign: state.sign };
          const raised = Object.fromEntries(Object.entries(dims).map(([key, value]) => [key, value * Number(power)]));
          return { dims: add(state.dims, raised, state.sign), sign: state.sign };
        },
        { dims: {}, sign: 1 },
      ).dims;

  const compound = COMPOUND.map(([quantity, unit, formula]) => {
    const want = formulaDims(formula);
    const got = unitDims(unit, symbols);
    if (!want || !got || !same(want, got)) problems.push(`${quantity}: ${unit} is ${JSON.stringify(got)}, ${formula} is ${JSON.stringify(want)}`);
    return { quantity, unit };
  });
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  const pretty = (expression: string) =>
    expression.replace(/<sup>([^<]*)<\/sup>/g, (_, power: string) =>
      [...power.replace(/\s/g, "").replace(/[−–]/g, "-")].map((char) => Object.entries(SUPER).find(([, digit]) => digit === char)?.[0] ?? char).join(""),
    );
  const topics: BuiltTopic[] = [
    {
      key: "base",
      title: "Основні одиниці SI",
      range: "7 одиниць",
      items: base.map((unit, index) => ({ key: `b-${index}`, front: capital(unit.quantity), back: `${unit.name}, ${unit.symbol}` })),
    },
    {
      key: "named",
      title: "Похідні одиниці з власними назвами",
      range: `${named.length} одиниць`,
      items: named.map((unit) => ({ key: `u-${named.indexOf(unit)}`, front: capital(unit.quantity), back: `${unit.name}, ${unit.symbol}`, extra: pretty(unit.expression) })),
    },
    {
      key: "compound",
      title: "Одиниці без власних назв",
      range: `${compound.length} одиниць`,
      items: compound.map((unit, index) => ({ key: `c-${index}`, front: unit.quantity, back: unit.unit })),
    },
  ];
  writeDeck({
    slug: "nmt-physics-units",
    subject: "physics",
    kind: "pair",
    title: "Фізичні величини та їх одиниці SI",
    source: { label: "Вікіпедія: «Міжнародна система одиниць» (таблиці основних і похідних одиниць)", url: pageUrl(SITE, ARTICLE) },
    topics,
  });
};

await run();
