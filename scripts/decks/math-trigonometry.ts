// The trigonometry values deck: src/data/decks/nmt-math-trigonometry.json. The values of sin,
// cos, tg and ctg at the angles the NMT uses, and the arcsin/arccos/arctg of the table values.
// Each card's answer is read back from its own text ("√3/2", "π/6", "не існує") and checked by
// computing the front, so a typo in a value cannot reach the site.
// Run: npx tsx scripts/decks/math-trigonometry.ts
import { Problems } from "./checks";
import { writeDeck, type BuiltTopic } from "./write-deck";

const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180] as const;
const NONE = "не існує";

type Func = "sin" | "cos" | "tg" | "ctg";
const RADIANS = (degrees: number) => (degrees * Math.PI) / 180;
const COMPUTE: Record<Func, (x: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tg: (x) => Math.sin(x) / Math.cos(x),
  ctg: (x) => Math.cos(x) / Math.sin(x),
};

// The exact values the table uses, as text and as a number.
const EXACT: [string, number][] = [
  ["0", 0],
  ["1/2", 1 / 2],
  ["√2/2", Math.SQRT2 / 2],
  ["√3/2", Math.sqrt(3) / 2],
  ["1", 1],
  ["√3/3", Math.sqrt(3) / 3],
  ["√3", Math.sqrt(3)],
];
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

// A number as the table writes it, or "не існує" past 10¹⁰ (tg 90°).
const exactText = (value: number): string | undefined => {
  if (!Number.isFinite(value) || Math.abs(value) > 1e10) return NONE;
  const found = EXACT.find(([, number]) => close(Math.abs(value), number));
  if (!found) return undefined;
  return value < -1e-12 ? `−${found[0]}` : found[0];
};

// "√3/2" -> 0.866…, "−1/2" -> −0.5, "π/6" -> 0.523…, "2π/3" -> 2.094…
const readValue = (text: string): number | undefined => {
  if (text === NONE) return Number.POSITIVE_INFINITY;
  const sign = text.startsWith("−") ? -1 : 1;
  const body = text.replace(/^−/, "");
  const match = body.match(/^(\d*)(√\d|π)?(?:\/(\d+))?$/);
  if (!match || (!match[1] && !match[2])) return undefined;
  const factor = match[1] ? Number(match[1]) : 1;
  const root = match[2] === "π" ? Math.PI : match[2] ? Math.sqrt(Number(match[2].slice(1))) : 1;
  return (sign * factor * root) / Number(match[3] ?? "1");
};

const piText = (degrees: number): string => {
  if (degrees === 0) return "0";
  const divisor = 180 / gcd(degrees, 180);
  const factor = degrees / gcd(degrees, 180);
  return `${factor === 1 ? "" : factor}π${divisor === 1 ? "" : `/${divisor}`}`;
};
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const run = async () => {
  const problems = new Problems();
  const tableTopic = (func: Func, title: string): BuiltTopic => ({
    key: func,
    title,
    range: `${ANGLES.length} кутів`,
    items: ANGLES.map((degrees) => {
      const value = COMPUTE[func](RADIANS(degrees));
      const back = exactText(value) ?? "?";
      const read = readValue(back);
      problems.check(back !== "?" && read !== undefined && (back === NONE ? Math.abs(value) > 1e10 : close(read, value)), `${func} ${degrees}°: ${back} is not ${value}`);
      return { key: `${func}-${degrees}`, front: `${func} ${degrees}°`, back, ...(degrees === 0 ? {} : { extra: `${degrees}° = ${piText(degrees)}` }) };
    }),
  });

  // arcsin, arccos, arctg of the table values: the answer is the angle in radians.
  const ARCS: [string, (x: number) => number, string[]][] = [
    ["arcsin", Math.asin, ["0", "1/2", "√2/2", "√3/2", "1", "−1/2", "−1"]],
    ["arccos", Math.acos, ["0", "1/2", "√2/2", "√3/2", "1", "−1/2", "−1"]],
    ["arctg", Math.atan, ["0", "√3/3", "1", "√3", "−1"]],
  ];
  const arcs: BuiltTopic = {
    key: "arcs",
    title: "Обернені функції",
    range: "19 значень",
    items: ARCS.flatMap(([name, compute, values]) =>
      values.map((text) => {
        const argument = readValue(text) ?? Number.NaN;
        const angle = compute(argument);
        const degrees = Math.round((angle * 180) / Math.PI);
        const back = degrees < 0 ? `−${piText(-degrees)}` : piText(degrees);
        problems.check(close(readValue(back) ?? Number.NaN, angle), `${name} ${text}: ${back} is not ${angle}`);
        return { key: `${name}-${argument.toFixed(4).replace(/[^0-9]/g, "")}${argument < 0 ? "n" : ""}`, front: `${name} (${text})`, back, extra: `${degrees < 0 ? "−" : ""}${Math.abs(degrees)}°` };
      }),
    ),
  };
  problems.check(arcs.items.length === 19, `arcs: ${arcs.items.length} values, the range says 19`);

  const topics = [tableTopic("sin", "Синус"), tableTopic("cos", "Косинус"), tableTopic("tg", "Тангенс"), tableTopic("ctg", "Котангенс"), arcs];
  problems.stopIfAny("nmt-math-trigonometry");
  writeDeck({
    slug: "nmt-math-trigonometry",
    subject: "math",
    kind: "pair",
    title: "Значення тригонометричних функцій",
    source: { label: "Обчислено скриптом; таблиця значень — у довідці НМТ з математики (УЦОЯО)", url: "https://testportal.gov.ua/matematyka-2026/" },
    topics,
  });
};

await run();
