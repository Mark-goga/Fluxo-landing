// Wiktionary and Wikipedia pages as wikitext, downloaded once into scripts/decks/.cache
// (git-ignored). Deck builders check every card against these pages, so a fact on the site
// always has a public page behind it.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
const CACHE = join(ROOT, "scripts", "decks", ".cache");
// Wikimedia asks automated clients to say who they are and where to read about them.
const AGENT = "FluxoDeckBuilder/1.0 (https://fluxo.today; educational, non-commercial)";

const cached = async (key: string, load: () => Promise<string>): Promise<string> => {
  mkdirSync(CACHE, { recursive: true });
  const file = join(CACHE, `${createHash("sha1").update(key).digest("hex").slice(0, 16)}.txt`);
  if (existsSync(file)) return readFileSync(file, "utf8");
  const text = await load();
  writeFileSync(file, text);
  return text;
};

// Requests go one at a time, and a "too many requests" answer is retried after a pause: the
// wikis ask bots to stay gentle.
let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(task: () => Promise<T>): Promise<T> => {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
};
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// The wait follows the wiki's Retry-After when it sends one; otherwise it doubles from 5 s, which
// covers the minutes a busy wiki can keep refusing. A server error (Wikidata's query service
// answers 502 under load) is retried the same way.
const download = async (url: string, attempt = 0): Promise<Response> => {
  const response = await fetch(url, { headers: { "user-agent": AGENT } });
  if ((response.status === 429 || response.status >= 500) && attempt < 8) {
    const asked = Number(response.headers.get("retry-after"));
    await response.body?.cancel();
    await pause(Number.isFinite(asked) && asked > 0 ? asked * 1000 : 5000 * 2 ** attempt);
    return download(url, attempt + 1);
  }
  return response;
};

// The page's wikitext, or "" when the page does not exist. Redirects are followed.
export const wikitext = (site: string, title: string): Promise<string> =>
  cached(`${site}|${title}`, () =>
    serial(async () => {
      const url = `https://${site}/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(title)}`;
      const response = await download(url);
      if (!response.ok) throw new Error(`${site} ${title}: HTTP ${response.status}`);
      const data = (await response.json()) as { query?: { pages?: { missing?: boolean; revisions?: { slots: { main: { content: string } } }[] }[] } };
      const page = data.query?.pages?.[0];
      await pause(1000);
      return page?.missing ? "" : (page?.revisions?.[0]?.slots.main.content ?? "");
    }),
  );

// Whether a title is a redirect, and to which page: a redirect is the wiki saying both names
// are the same thing.
export const redirectOf = (site: string, title: string): Promise<string> =>
  cached(`redirect|${site}|${title}`, () =>
    serial(async () => {
      const url = `https://${site}/w/api.php?action=query&format=json&formatversion=2&redirects=1&titles=${encodeURIComponent(title)}`;
      const response = await download(url);
      if (!response.ok) throw new Error(`${site} ${title}: HTTP ${response.status}`);
      const data = (await response.json()) as { query?: { redirects?: { to: string }[] } };
      await pause(1000);
      return data.query?.redirects?.[0]?.to ?? "";
    }),
  );

// Any other public page as text, cached the same way (the NIST table of constants).
export const webText = (url: string): Promise<string> =>
  cached(url, () =>
    serial(async () => {
      const response = await download(url);
      if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
      const text = await response.text();
      await pause(1000);
      return text;
    }),
  );

type SparqlRow = Record<string, { value: string } | undefined>;

// A Wikidata query's rows, each variable as its plain value.
export const sparql = async (query: string): Promise<Record<string, string>[]> => {
  const text = await webText(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`);
  const data = JSON.parse(text) as { results: { bindings: SparqlRow[] } };
  return data.results.bindings.map((row) => Object.fromEntries(Object.entries(row).map(([key, cell]) => [key, cell?.value ?? ""])));
};

// The Wikidata item behind a Wikipedia article, e.g. "Q7377", as the article itself records it
// (redirects followed); "" when the article does not exist.
export const itemOf = async (site: string, title: string): Promise<string> => {
  const text = await webText(`https://${site}/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${encodeURIComponent(title)}`);
  const data = JSON.parse(text) as { query?: { pages?: { pageprops?: { wikibase_item?: string } }[] } };
  return data.query?.pages?.[0]?.pageprops?.wikibase_item ?? "";
};

export const pageUrl = (site: string, title: string) => `https://${site}/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;

// One language's section of a Wiktionary entry ("==English==" … up to the next language).
export const languageSection = (text: string, heading: string): string => {
  const start = text.search(new RegExp(`^==\\s*${heading}\\s*==\\s*$`, "m"));
  if (start < 0) return "";
  const rest = text.slice(start + 2);
  const end = rest.search(/^==[^=].*==\s*$/m);
  return end < 0 ? rest : rest.slice(0, end);
};

// Wiktionary writes Ukrainian with stress marks (і́ти): they are dropped before comparing.
export const plain = (word: string) => word.normalize("NFD").replace(/[\u0300\u0301]/g, "").normalize("NFC").replace(/[’ʼ]/g, "'").toLowerCase().trim();

export const kebab = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Every translation into one language (Wiktionary code: "uk", "fr", "pl") on an English
// Wiktionary entry and its translation subpage.
export const translationsOfEnglish = async (word: string, language: string): Promise<Set<string>> => {
  const english = languageSection(await wikitext("en.wiktionary.org", word), "English");
  const subpage = /translation subpage|trans-see/.test(english) ? await wikitext("en.wiktionary.org", `${word}/translations`) : "";
  const pattern = new RegExp(`\\{\\{tt?\\+?\\|${language}\\|([^|}]+)`, "g");
  return new Set([...`${english}\n${subpage}`.matchAll(pattern)].map((match) => plain((match[1] ?? "").replace(/\[\[|\]\]/g, ""))));
};

// Every Ukrainian translation on an English Wiktionary entry and its translation subpage.
export const ukrainianOfEnglish = (word: string): Promise<Set<string>> => translationsOfEnglish(word, "uk");

// A foreign word's meaning through English: the English words its English Wiktionary definitions
// link ("# to [[make]], [[do]]"), and those they name through a template ("# {{l|en|silence}}",
// "# {{tcl|fr|museum|…}}"), then their Ukrainian translations.
const glossesOf = (definitions: string[], pattern: RegExp): string[] =>
  [...new Set(definitions.flatMap((line) => [...line.matchAll(pattern)].map((match) => match[1] ?? "")).filter((gloss) => gloss && gloss !== "to"))].slice(0, 6);

export const ukrainianThroughEnglish = async (word: string, language: string): Promise<Set<string>> => {
  const section = languageSection(await wikitext("en.wiktionary.org", word), language);
  const definitions = section.split("\n").filter((line) => /^#\s/.test(line));
  const glosses = [...new Set([...glossesOf(definitions, /\[\[([a-z ]+?)(?:\|[^\]]*)?\]\]/g), ...glossesOf(definitions, /\{\{(?:l\|en|tcl\|[a-z]+)\|([a-z ]+?)[|}]/g)])];
  const sets = await Promise.all(glosses.map((gloss) => ukrainianOfEnglish(gloss)));
  return new Set(sets.flatMap((set) => [...set]));
};
