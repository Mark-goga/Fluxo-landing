// The physical constants deck: src/data/decks/nmt-physics-constants.json. The constants are the
// ones NMT physics tasks give or expect; each card's answer is read back from its own text (the
// number and the unit) and checked against NIST's table of CODATA values: the number must be
// within 1% of NIST's, and the unit must have the same dimensions as NIST's unit. An extra line
// "точно …" must equal NIST's value, and "≈ …" must be within 2% of it.
// Run: npx tsx scripts/decks/physics-constants.ts
import { Problems } from "./checks";
import { webText } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const NIST = "https://physics.nist.gov/cuu/Constants/Table/allascii.txt";

// front, back ("number unit"), the NIST row (or a value derived from NIST rows), and an extra line.
type Constant = { front: string; back: string; nist: string | ((value: (name: string) => number) => number); unit?: string; extra?: string };

const GROUPS: { key: string; title: string; items: Constant[] }[] = [
  {
    key: "mechanics",
    title: "Механіка і молекулярна фізика",
    items: [
      { front: "Швидкість світла у вакуумі, c", back: "3·10⁸ м/с", nist: "speed of light in vacuum", extra: "точно 299 792 458 м/с" },
      { front: "Гравітаційна стала, G", back: "6,67·10⁻¹¹ Н·м²/кг²", nist: "Newtonian constant of gravitation" },
      { front: "Прискорення вільного падіння, g", back: "9,8 м/с²", nist: "standard acceleration of gravity" },
      { front: "Нормальний атмосферний тиск", back: "101 325 Па", nist: "standard atmosphere", extra: "≈ 1·10⁵ Па" },
      { front: "Стала Авогадро, Nₐ", back: "6,02·10²³ моль⁻¹", nist: "Avogadro constant" },
      { front: "Стала Больцмана, k", back: "1,38·10⁻²³ Дж/К", nist: "Boltzmann constant" },
      { front: "Універсальна газова стала, R", back: "8,31 Дж/(моль·К)", nist: "molar gas constant" },
      { front: "Молярний об'єм газу за нормальних умов", back: "22,4 л/моль", nist: "molar volume of ideal gas (273.15 K, 101.325 kPa)" },
      { front: "Атомна одиниця маси", back: "1,66·10⁻²⁷ кг", nist: "atomic mass constant" },
    ],
  },
  {
    key: "electricity-atoms",
    title: "Електрика, атом і світло",
    items: [
      { front: "Елементарний заряд, e", back: "1,6·10⁻¹⁹ Кл", nist: "elementary charge" },
      { front: "Маса електрона, mₑ", back: "9,1·10⁻³¹ кг", nist: "electron mass" },
      { front: "Маса протона, mₚ", back: "1,67·10⁻²⁷ кг", nist: "proton mass" },
      { front: "Маса нейтрона, mₙ", back: "1,675·10⁻²⁷ кг", nist: "neutron mass" },
      { front: "Електрична стала, ε₀", back: "8,85·10⁻¹² Ф/м", nist: "vacuum electric permittivity" },
      { front: "Коефіцієнт у законі Кулона, k = 1/(4πε₀)", back: "9·10⁹ Н·м²/Кл²", nist: (value) => 1 / (4 * Math.PI * value("vacuum electric permittivity")), unit: "N m^2 C^-2" },
      { front: "Магнітна стала, μ₀", back: "4π·10⁻⁷ Гн/м", nist: "vacuum mag. permeability", extra: "≈ 1,26·10⁻⁶ Гн/м" },
      { front: "Стала Планка, h", back: "6,63·10⁻³⁴ Дж·с", nist: "Planck constant" },
      { front: "Стала Фарадея, F", back: "9,65·10⁴ Кл/моль", nist: "Faraday constant" },
      { front: "1 електрон-вольт", back: "1,6·10⁻¹⁹ Дж", nist: "electron volt" },
      { front: "Стала Стефана — Больцмана, σ", back: "5,67·10⁻⁸ Вт/(м²·К⁴)", nist: "Stefan-Boltzmann constant" },
    ],
  },
];

type Dims = Record<string, number>;
const D = (pairs: [string, number][]): Dims => Object.fromEntries(pairs);
// Every unit either side uses, in SI base units. A litre is m³ here: only the dimension is compared.
const UNITS: Record<string, Dims> = {
  m: D([["m", 1]]),
  kg: D([["kg", 1]]),
  s: D([["s", 1]]),
  A: D([["A", 1]]),
  K: D([["K", 1]]),
  mol: D([["mol", 1]]),
  Hz: D([["s", -1]]),
  N: D([["kg", 1], ["m", 1], ["s", -2]]),
  J: D([["kg", 1], ["m", 2], ["s", -2]]),
  W: D([["kg", 1], ["m", 2], ["s", -3]]),
  C: D([["A", 1], ["s", 1]]),
  Pa: D([["kg", 1], ["m", -1], ["s", -2]]),
  F: D([["kg", -1], ["m", -2], ["s", 4], ["A", 2]]),
  H: D([["kg", 1], ["m", 2], ["s", -2], ["A", -2]]),
  L: D([["m", 3]]),
};
const UKRAINIAN: Record<string, string> = { м: "m", кг: "kg", с: "s", А: "A", К: "K", моль: "mol", Гц: "Hz", Н: "N", Дж: "J", Вт: "W", Кл: "C", Па: "Pa", Ф: "F", Гн: "H", л: "L" };
const SUPER = "⁰¹²³⁴⁵⁶⁷⁸⁹";
// ¹²³ sit apart from ⁰⁴⁵⁶⁷⁸⁹ in Unicode, so the digits are listed, not ranged.
const EXP = "[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]";

const add = (a: Dims, b: Dims, times: number): Dims => {
  const out = { ...a };
  Object.entries(b).forEach(([key, value]) => {
    out[key] = (out[key] ?? 0) + value * times;
  });
  return Object.fromEntries(Object.entries(out).filter(([, value]) => value !== 0));
};
const same = (a: Dims, b: Dims) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
const power = (text: string) => Number([...text].map((char) => (char === "⁻" ? "-" : String(SUPER.indexOf(char)))).join("") || "1");

// "m^3 kg^-1 s^-2" -> dimensions.
const nistDims = (unit: string): Dims | undefined =>
  unit
    .split(" ")
    .filter(Boolean)
    .reduce<Dims | undefined>((dims, token) => {
      const [symbol = "", exponent = "1"] = token.split("^");
      const base = UNITS[symbol];
      return dims && base ? add(dims, base, Number(exponent)) : undefined;
    }, {});

// "Н·м²/кг²", "Дж/(моль·К)", "моль⁻¹" -> dimensions.
const cardDims = (unit: string): Dims | undefined => {
  const [top = "", bottom = ""] = unit.replace(/[()]/g, "").split("/");
  const side = (text: string): Dims | undefined =>
    text
      .split("·")
      .filter(Boolean)
      .reduce<Dims | undefined>((dims, token) => {
        const match = token.match(new RegExp(`^(.+?)(${EXP}*)$`));
        const base = UNITS[UKRAINIAN[match?.[1] ?? ""] ?? ""];
        return dims && base ? add(dims, base, power(match?.[2] ?? "")) : undefined;
      }, {});
  const up = side(top);
  const down = bottom ? side(bottom) : {};
  return up && down ? add(up, down, -1) : undefined;
};

// "6,67·10⁻¹¹ Н·м²/кг²" -> 6.67e-11 and "Н·м²/кг²"; "4π·10⁻⁷ Гн/м" -> 4π·10⁻⁷.
const readBack = (back: string): { value: number; unit: string } | undefined => {
  const match = back.match(new RegExp(`^([\\d\\s]+(?:,\\d+)?)(π)?(?:·10(${EXP}+))?\\s+(\\S+)$`));
  if (!match) return undefined;
  const mantissa = Number((match[1] ?? "").replace(/\s/g, "").replace(",", "."));
  return { value: mantissa * (match[2] ? Math.PI : 1) * 10 ** (match[3] ? power(match[3]) : 0), unit: match[4] ?? "" };
};

const run = async () => {
  const problems = new Problems();
  const table = new Map(
    (await webText(NIST))
      .split("\n")
      .map((line) => line.trim().split(/\s{2,}/))
      .filter((cells) => cells.length >= 3)
      .map(([name = "", value = "", , unit = ""]) => [name, { value: Number(value.replace(/\s/g, "").replace("...", "")), unit: unit === "" ? "" : unit }] as const),
  );
  problems.check(table.size > 300, `NIST table: read only ${table.size} rows`);
  const valueOf = (name: string): number => {
    const row = table.get(name);
    problems.check(row !== undefined, `NIST has no "${name}"`);
    return row?.value ?? Number.NaN;
  };

  GROUPS.flatMap((group) => group.items).forEach((constant) => {
    const read = readBack(constant.back);
    if (!problems.check(read !== undefined, `${constant.front}: cannot read "${constant.back}"`) || !read) return;
    const reference = typeof constant.nist === "string" ? valueOf(constant.nist) : constant.nist(valueOf);
    const nistUnit = typeof constant.nist === "string" ? (table.get(constant.nist)?.unit ?? "") : (constant.unit ?? "");
    const litres = read.unit.startsWith("л") ? 1e-3 : 1;
    const error = Math.abs(read.value * litres - reference) / Math.abs(reference);
    problems.check(error <= 0.01, `${constant.front}: ${constant.back} is ${(error * 100).toFixed(2)}% off NIST ${reference}`);
    if (constant.extra) {
      const exact = constant.extra.startsWith("точно ");
      const other = readBack(constant.extra.replace(/^(точно|≈)\s+/, ""));
      const otherError = other ? Math.abs(other.value - reference) / Math.abs(reference) : Number.POSITIVE_INFINITY;
      problems.check(/^(точно|≈)\s/.test(constant.extra) && otherError <= (exact ? 1e-9 : 0.02), `${constant.front}: extra "${constant.extra}" does not match NIST ${reference}`);
    }
    const want = nistDims(nistUnit);
    const got = cardDims(read.unit);
    problems.check(want !== undefined && got !== undefined && same(want, got), `${constant.front}: unit ${read.unit} is ${JSON.stringify(got)}, NIST "${nistUnit}" is ${JSON.stringify(want)}`);
  });
  problems.stopIfAny("nmt-physics-constants");

  const topics: BuiltTopic[] = GROUPS.map((group) => ({
    key: group.key,
    title: group.title,
    range: `${group.items.length} сталих`,
    items: group.items.map((constant, index) => ({ key: `${group.key}-${index + 1}`, front: constant.front, back: constant.back, ...(constant.extra ? { extra: constant.extra } : {}) })),
  }));
  writeDeck({
    slug: "nmt-physics-constants",
    subject: "physics",
    kind: "pair",
    title: "Фізичні сталі для задач НМТ",
    source: { label: "NIST: CODATA — значення фундаментальних фізичних сталих", url: NIST },
    topics,
  });
};

await run();
