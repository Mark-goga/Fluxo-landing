// What the deck builders share when they check a card against a page: the page's wikitext read
// as plain words, its lead, and the list of problems that stops a deck from being written.
import { plain } from "./wiki";

const dropNested = (text: string, pattern: RegExp): string => {
  const next = text.replace(pattern, "");
  return next === text ? text : dropNested(next, pattern);
};

// Wikitext as the words a reader sees: references, comments, templates, files and markup go;
// a link keeps its shown text. Stress marks are dropped and the case is lowered.
export const prose = (wikitext: string): string =>
  plain(
    dropNested(
      wikitext
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<ref[^>]*\/>/g, "")
        .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, ""),
      /\{\{[^{}]*\}\}/g,
    )
      .replace(/\[\[(?:Файл|File|Зображення|Image|Категорія|Category):[^\]]*(?:\[\[[^\]]*\]\][^\]]*)*\]\]/gi, "")
      .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
      .replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, "$1")
      .replace(/'{2,}/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;|&#160;/g, " ")
      .replace(/[«»"„“”]/g, " ")
      .replace(/[‐‑‒–—―]/g, "-")
      .replace(/\s+/g, " "),
  );

// The article's opening, before its first section heading.
export const lead = (wikitext: string): string => {
  const end = wikitext.search(/^==[^=]/m);
  return prose(end < 0 ? wikitext : wikitext.slice(0, end));
};

// Whether the text names every one of the stems (a stem is the start of a word, so "клітин"
// finds "клітина" and "клітинна").
export const names = (text: string, ...stems: string[]): boolean =>
  stems.every((stem) => new RegExp(`(^|[^\\p{L}])${plain(stem).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(text));

// A builder collects every problem first and writes nothing while any is left.
export class Problems {
  private readonly list: string[] = [];

  check(ok: boolean, message: string): boolean {
    if (!ok) this.list.push(message);
    return ok;
  }

  stopIfAny(slug: string): void {
    if (this.list.length === 0) return;
    console.error(`${slug}: ${this.list.length} problem(s)\n${this.list.map((line) => `  - ${line}`).join("\n")}`);
    process.exit(1);
  }
}

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
