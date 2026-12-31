// The exact values of sin, cos, tg and ctg as a school table writes them ("√3/2", "π/6"). The deck
// builder (scripts/decks/math-trigonometry.ts) and the whole table on the trigonometry page both
// use it; every value is computed, so a typo cannot reach the site.
export const TRIG_FUNCTIONS = ["sin", "cos", "tg", "ctg"] as const;
export type TrigFunction = (typeof TRIG_FUNCTIONS)[number];
export type TrigRow = { degrees: number; radians: string; values: (string | null)[] };

const TABLE_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360];

const EXACT: [string, number][] = [
  ["0", 0],
  ["1/2", 1 / 2],
  ["√2/2", Math.SQRT2 / 2],
  ["√3/2", Math.sqrt(3) / 2],
  ["1", 1],
  ["√3/3", Math.sqrt(3) / 3],
  ["√3", Math.sqrt(3)],
];

export const trigValue: Record<TrigFunction, (radians: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tg: (x) => Math.sin(x) / Math.cos(x),
  ctg: (x) => Math.cos(x) / Math.sin(x),
};

export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// The value as text, null where the function has none (tg 90°), undefined for a value the table does not hold.
export const exactText = (value: number): string | null | undefined => {
  if (!Number.isFinite(value) || Math.abs(value) > 1e10) return null;
  const found = EXACT.find(([, number]) => Math.abs(Math.abs(value) - number) < 1e-9);
  if (!found) return undefined;
  return value < -1e-9 ? `−${found[0]}` : found[0];
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export const piText = (degrees: number): string => {
  if (degrees === 0) return "0";
  const common = gcd(degrees, 180);
  const factor = degrees / common;
  const divisor = 180 / common;
  return `${factor === 1 ? "" : factor}π${divisor === 1 ? "" : `/${divisor}`}`;
};

export const trigTable = (): TrigRow[] =>
  TABLE_ANGLES.map((degrees) => ({
    degrees,
    radians: piText(degrees),
    values: TRIG_FUNCTIONS.map((name) => {
      const text = exactText(trigValue[name](toRadians(degrees)));
      if (text === undefined) throw new Error(`${name} ${degrees}° has no exact value`);
      return text;
    }),
  }));
