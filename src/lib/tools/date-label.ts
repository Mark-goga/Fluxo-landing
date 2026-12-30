// A date as Ukrainian writes it: "882 р.", "945–964 рр.", "1830-ті рр.", "травень 1648 р.".
// The deck files hold the bare number; centuries ("VI ст. до н. е.") already carry their word.
// The space is non-breaking, so "р." never starts a line.
const NB = "\u00a0";

export const dateLabel = (date: string): string => {
  const [, year, month] = date.match(/^(\d{3,4}), (.+)$/) ?? [];
  if (year && month) return `${month} ${year}${NB}р.`;
  if (/^\d{3,4}–\d{3,4}(-ті)?$/.test(date) || /\d{4}-(ті|х)$/.test(date)) return `${date}${NB}рр.`;
  return date.replace(/\d{3,4}(?=$| –)/g, (found) => `${found}${NB}р.`);
};

// "князь, 882–912" → "князь, 882–912 рр.", "полковник, пом. 1648" → "полковник, пом. 1648 р.".
export const yearsLabel = (note: string): string =>
  note.replace(/(\d{3,4}–)?\d{3,4}$/, (found) => `${found}${NB}${found.includes("–") ? "рр." : "р."}`);

// A card with a year is easier to start with than "VI–VII ст.".
export const hasYear = (date: string): boolean => /\d{3,4}/.test(date);
