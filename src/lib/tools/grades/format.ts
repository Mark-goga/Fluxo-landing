import type { Grade } from "./average";
import type { Plural } from "./copy";

const MINUS = "\u2212";

export const gradeLabel = (grade: Grade, locale: string): string =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(grade.value)}${grade.mark === "-" ? MINUS : (grade.mark ?? "")}`;

export const numberLabel = (value: number, locale: string, digits = 2): string =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);

// Two decimals, but never "2,50" for an average that is not exactly the half: that third digit
// is the whole difference between two final grades.
export const averageLabel = (value: number, locale: string): string => {
  const cents = Math.round(value * 100);
  const looksLikeHalf = cents % 100 === 50 && Math.abs(value * 100 - cents) > 1e-4;
  const digits = looksLikeHalf ? 3 : 2;
  const shown = looksLikeHalf ? (value * 100 < cents ? Math.floor(value * 1000) : Math.ceil(value * 1000)) / 1000 : value;
  return new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(shown);
};

export const fill = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

export const plural = (forms: Plural, count: number, locale: string): string =>
  fill(forms[new Intl.PluralRules(locale).select(count)] ?? forms.other, { n: numberLabel(count, locale) });

export const parseNumber = (text: string): number | null => {
  const trimmed = text.trim().replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(trimmed)) return null;
  return Number(trimmed);
};
