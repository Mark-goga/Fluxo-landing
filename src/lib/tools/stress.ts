import { escapeHtml } from "./html";

// Stress in the deck data is the stressed vowel written in upper case ("кропивА");
// a word with two accepted stresses lists both ("алфАвіт і алфавІт"), and a note that
// tells two homographs apart follows in brackets ("вИгода (користь)").
const VOWELS = new Set(Array.from("аеєиіїоуюя"));
const NOTE = /\s*(\([^)]*\))\s*$/u;
const VARIANT_SEPARATOR = " і ";

export type StressEntry = {
  word: string;
  note: string | null;
  stressed: number[];
};

const upperIndex = (variant: string): number => Array.from(variant).findIndex((char) => char !== char.toLowerCase());

export const parseStress = (back: string): StressEntry => {
  const note = NOTE.exec(back)?.[1] ?? null;
  const bare = back.replace(NOTE, "").trim();
  const variants = bare.split(VARIANT_SEPARATOR).map((variant) => variant.trim());
  const word = (variants[0] ?? "").toLowerCase();
  const stressed = variants.map(upperIndex).filter((index) => index >= 0);
  return { word, note, stressed: [...new Set(stressed)] };
};

export const vowelPositions = (word: string): number[] =>
  Array.from(word).flatMap((char, index) => (VOWELS.has(char.toLowerCase()) ? [index] : []));

// "<mark>" highlights the answer on a card; "acc" draws an accent over the vowel (the site
// font has no combining acute) for test options and memory hints.
export const stressHtml = (word: string, index: number, tag: "mark" | "acc"): string =>
  Array.from(word)
    .map((char, position) => {
      const safe = escapeHtml(char);
      if (position !== index) return safe;
      return tag === "mark" ? `<mark>${safe}</mark>` : `<span class="acc">${safe}</span>`;
    })
    .join("");

export const stressedWordsHtml = (entry: StressEntry, tag: "mark" | "acc", joiner: string): string =>
  entry.stressed.map((index) => stressHtml(entry.word, index, tag)).join(joiner);

// A hint written in the same notation ("як травА") with every upper-case vowel accented.
export const stressTextHtml = (text: string): string =>
  Array.from(text)
    .map((char) => {
      const lower = char.toLowerCase();
      if (char !== lower && VOWELS.has(lower)) return `<span class="acc">${escapeHtml(lower)}</span>`;
      return escapeHtml(char);
    })
    .join("");
