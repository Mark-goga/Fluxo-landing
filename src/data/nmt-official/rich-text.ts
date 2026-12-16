// The text of an official task keeps the marks that carry its meaning: a bold letter (the stressed
// vowel in "фен<b>о</b>мен"), italics (a variable), raised and lowered characters (x<sup>2</sup>,
// H<sub>2</sub>O), and a table printed in the task (<table>, <tr>, <td> with its colspan and
// rowspan). It is stored as HTML with only these tags, everything else escaped, so a page can
// show it as it is.
// A formula is LaTeX inside <tex> (escaped like any text, no tags inside), drawn by KaTeX when
// the page is built (math.ts): a fraction, a root, an integral that plain text cannot set.
const TAGS = ["b", "i", "sup", "sub", "table", "tr", "td", "tex"] as const;

// A formula as words for a picture's description or a search: the TeX commands become their signs.
const TEX_SIGNS: Record<string, string> = {
  pi: "π", alpha: "α", beta: "β", gamma: "γ", Delta: "Δ", delta: "δ", lambda: "λ", mu: "μ", nu: "ν", rho: "ρ", varphi: "φ", phi: "φ", omega: "ω", Omega: "Ω",
  infty: "∞", cdot: "·", times: "×", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", pm: "±", circ: "°", to: "→", rightarrow: "→", angle: "∠", perp: "⊥", parallel: "∥", in: "∈", cup: "∪", cap: "∩", varnothing: "∅",
  sqrt: "√", log: "log", ln: "ln", lg: "lg", sin: "sin", cos: "cos", tg: "tg", ctg: "ctg", tan: "tg", cot: "ctg",
};
export const texText = (tex: string) =>
  tex
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
    .replace(/\\(?:text|mathrm|mathit|operatorname)\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (_, name: string) => TEX_SIGNS[name] ?? "")
    .replace(/\\[,;:! ]/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const escapeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export const plainText = (rich: string) =>
  rich
    .replace(/<tex>([^<]*)<\/tex>/g, (_, tex: string) => texText(tex.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"))
    .replace(/<\/(td|tr)>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

// Only the four tags, each closed in the order it was opened, and no other markup or bare "&".
export const isRichText = (rich: string): boolean => {
  const open: string[] = [];
  const tags = Array.from(rich.matchAll(/<(\/?)([a-z]+)((?: (?:colspan|rowspan)="[1-9]\d?")*)>/g));
  const balanced = tags.every((match) => {
    const [, closing, name = "", attributes = ""] = match;
    if (!(TAGS as readonly string[]).includes(name)) return false;
    if (attributes && (closing || name !== "td")) return false;
    if (!closing) {
      open.push(name);
      return true;
    }
    return open.pop() === name;
  });
  const rest = rich.replace(/<\/?(b|i|sup|sub|table|tr|tex)>|<\/td>|<td(?: (?:colspan|rowspan)="[1-9]\d?")*>/g, "").replace(/&(amp|lt|gt);/g, "");
  // A formula holds only its TeX, no tags.
  const formulas = Array.from(rich.matchAll(/<tex>([\s\S]*?)<\/tex>/g)).every((match) => !/[<>]/.test(match[1] ?? ""));
  return balanced && formulas && open.length === 0 && !/[<>&]/.test(rest);
};

// A table with nothing in any cell is a booklet's grid to mark the answer in, never part of a task.
export const hasEmptyTable = (rich: string): boolean =>
  Array.from(rich.matchAll(/<table>([\s\S]*?)<\/table>/g)).some((match) => !plainText(match[1] ?? "").trim());

// A shared text keeps its line breaks: a verse line, a paragraph.
export const richLinesHtml = (rich: string) => rich.split("\n").join("<br>");
