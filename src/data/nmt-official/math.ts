import katex from "katex";

// The formulas of an official task's rich text (<tex>…</tex>, rich-text.ts) drawn as KaTeX's HTML
// when the page is built, so a page needs only KaTeX's stylesheet and no script. A formula that
// KaTeX cannot read stops the build: the import checks every one first (scripts/nmt/import.ts).
const unescape = (text: string) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export const texHtml = (tex: string): string => katex.renderToString(tex, { throwOnError: true, output: "htmlAndMathml", strict: "ignore" });

export const mathHtml = (rich: string): string => rich.replace(/<tex>([^<]*)<\/tex>/g, (_, tex: string) => texHtml(unescape(tex)));
