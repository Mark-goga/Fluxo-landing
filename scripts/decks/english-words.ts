// The deck of English words by topic for the site's languages (english-words-<code>): the words of
// english-words/words.json with the meaning in the page's language. Every word is checked twice:
// its level is the one the CEFR-J Vocabulary Profile gives that part of speech, and every word of
// its meaning is proven by English Wiktionary: it is among that language's translations of the same
// part of speech (on the word's page or the page it sends the reader to for a sense), or its own entry
// explains it by the English word ("Arzt": "physician, doctor"). A word Wiktionary has no fitting translation
// for is named in the language file's `wikipedia`, and its meaning must be the title of that English article in the page's language. The pronunciation is Wiktionary's, British where it gives one, in one notation.
// A new language is one file, english-words/<code>.json. Run: npx tsx scripts/decks/english-words.ts
// `--candidates <code>` prints the translations Wiktionary offers for every word instead of building.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Deck } from "../../src/data/decks/deck-schema";
import { Problems } from "./checks";
import { kebab, languageSection, plain, webText, wikitext } from "./wiki";
import { writeDeck } from "./write-deck";

type Pos = "noun" | "adjective";
type WordTopic = { key: string; pos: Pos; words: string[] };
// `singulars` gives the dictionary form of a meaning used in the plural ("meble": "mebel"),
// `wikipedia` the English article that proves the meaning of a word instead of Wiktionary.
type Translation = { language: Deck["language"]; title: string; topics: Record<string, string>; meanings: Record<string, string>; singulars?: Record<string, string>; wikipedia?: Record<string, string> };
type Entry = { word: string; level: string; ipa: string };

const LEVELS_URL = "https://raw.githubusercontent.com/openlanguageprofiles/olp-en-cefrj/master/cefrj-vocabulary-profile-1.5.csv";
const SOURCE = {
  label: "CEFR-J Vocabulary Profile 1.5 (Tono Laboratory, TUFS), Wiktionary",
  url: "https://github.com/openlanguageprofiles/olp-en-cefrj",
};
const LEVELS = ["A1", "A2", "B1", "B2"];

const FOLDER = join(dirname(fileURLToPath(import.meta.url)), "english-words");
const readJson = <T>(file: string): T => JSON.parse(readFileSync(join(FOLDER, file), "utf8")) as T;

const { topics } = readJson<{ topics: WordTopic[] }>("words.json");
const translations = readdirSync(FOLDER)
  .filter((file) => file.endsWith(".json") && file !== "words.json")
  .sort()
  .map((file) => readJson<Translation>(file));

// Wiktionary files Norwegian Bokmål translations under "nb" and the older "no".
const WIKTIONARY_CODES: Partial<Record<Deck["language"], string[]>> = { nb: ["nb", "no"] };

// Entries that send the reader to another page for the translations: a British spelling to the
// American one, a short form to the full word.
const SAME_ENTRY: Record<string, string> = { neighbour: "neighbor", flavour: "flavor", trousers: "pants", exam: "examination", fridge: "refrigerator" };

const levelsOf = async (): Promise<Map<string, string>> => {
  const lines = (await webText(LEVELS_URL)).split(/\r?\n/).slice(1).filter(Boolean);
  return new Map(
    lines.flatMap((line) => {
      const [headword = "", pos = "", level = ""] = line.split(",");
      return headword.split("/").map((word) => [`${word.trim()}|${pos}`, level] as const);
    }),
  );
};

const english = async (word: string) => languageSection(await wikitext("en.wiktionary.org", word), "English");

// The parts of an entry under one part-of-speech heading, each up to the next heading of its own depth or higher.
const posSections = (text: string, pos: Pos): string =>
  text
    .split(/^(?=={3,4}[^=\n]+={3,4}\s*$)/m)
    .reduce<{ open: boolean; kept: string[] }>(
      ({ open, kept }, part) => {
        const heading = /^={3,4}([^=\n]+)={3,4}/.exec(part)?.[1]?.trim() ?? "";
        const isPos = heading.toLowerCase() === pos;
        const isDetail = /^(Translations|Synonyms|Antonyms|Derived terms|Related terms|Usage notes|Coordinate terms|Descendants|See also|Hyponyms|Hypernyms|Meronyms|Holonyms|Alternative forms|Quotations|Collocations|Declension|Conjugation|Inflection|Troponyms)$/.test(heading);
        const next = isPos || (open && isDetail);
        return { open: next, kept: next ? [...kept, part] : kept };
      },
      { open: false, kept: [] },
    )
    .kept.join("\n");

const ownTranslations = async (name: string, pos: Pos): Promise<string> => {
  const own = posSections(await english(name), pos);
  const subpage = /translation subpage/.test(own) ? posSections(languageSection(await wikitext("en.wiktionary.org", `${name}/translations`), "English"), pos) : "";
  return `${own}\n${subpage}`;
};

// "{{trans-see|medical doctor|physician}}": the translations of this sense are on the page of "physician".
const senseTargets = (text: string): string[] =>
  [...text.matchAll(/\{\{trans-see\|([^{}]+)\}\}/g)].flatMap((match) => {
    const parts = (match[1] ?? "").split("|").filter((part) => !/^\w+=/.test(part));
    return (parts.length > 1 ? parts.slice(1) : parts).map((part) => part.replace(/\[\[|\]\]/g, "").replace(/#.*$/, "").trim());
  });

const translationText = async (word: string, pos: Pos): Promise<string> => {
  const names = [word, SAME_ENTRY[word]].filter((name): name is string => Boolean(name));
  const own = (await Promise.all(names.map((name) => ownTranslations(name, pos)))).join("\n");
  const targets = [...new Set(senseTargets(own))].filter((name) => name && !names.includes(name));
  const linked = await Promise.all(targets.map((name) => ownTranslations(name, pos)));
  return [own, ...linked].join("\n");
};

const HEADINGS: Record<Deck["language"], string> = {
  en: "English",
  uk: "Ukrainian",
  pl: "Polish",
  de: "German",
  fr: "French",
  pt: "Portuguese",
  cs: "Czech",
  sv: "Swedish",
  nb: "Norwegian Bokmål",
  es: "Spanish",
  nl: "Dutch",
};

// Only Ukrainian is written with stress marks on Wiktionary; elsewhere an accent is part of the word.
const spelled = (word: string, language: Deck["language"]) => (language === "uk" ? plain(word) : word.normalize("NFC").toLowerCase().trim());

const isDefinedAs = async (meaning: string, word: string, language: Deck["language"]): Promise<boolean> => {
  const entry = languageSection(await wikitext("en.wiktionary.org", meaning), HEADINGS[language]);
  const names = [word, SAME_ENTRY[word]].filter(Boolean).join("|");
  return entry.split("\n").some((line) => /^#+\s/.test(line) && new RegExp(`(^|[^\\p{L}-])(${names})(?![\\p{L}-])`, "iu").test(line));
};

const wikipediaTitle = async (article: string, language: Deck["language"]): Promise<string> => {
  const params = new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", prop: "langlinks", lllang: language, titles: article });
  const data = JSON.parse(await webText(`https://en.wikipedia.org/w/api.php?${params}`)) as { query: { pages: { langlinks?: { title: string }[] }[] } };
  return data.query.pages[0]?.langlinks?.[0]?.title ?? "";
};

const wordsIn = (text: string, language: Deck["language"]): string[] =>
  (WIKTIONARY_CODES[language] ?? [language]).flatMap((code) =>
    [...text.matchAll(new RegExp(`\\{\\{tt?\\+?\\|${code}\\|([^|}]+)`, "g"))].map((match) => (match[1] ?? "").replace(/\[\[(?:[^\]|]*\|)?|\]\]/g, "").trim()),
  );

// One notation for the whole deck, the one learner's dictionaries use: Wiktionary's editors write the
// same sounds with and without tie bars, syllable dots, a silent final r in brackets, ɹ or r, ɛ or e.
const learnerIpa = (ipa: string): string =>
  ipa
    .normalize("NFD")
    .replace(/[\u0361\u035C\u032F\u0329.]/g, "")
    .normalize("NFC")
    .replace(/\([rɹ]\)/g, "")
    .replace("i(ː)", "i")
    .replace(/ɹ/g, "r")
    .replace(/ɛ/g, "e")
    .replace(/a(?![ɪʊ])/g, "æ")
    .replace(/^\/ˈ([^ˈˌ]+)\/$/, (whole, body: string) => ((body.match(/[iɪeæɑɒɔʊuʌəɜ]+ː?/g) ?? []).length === 1 ? `/${body}/` : whole));

// Received Pronunciation first, then British, then a line without an accent label. Lines that are
// only "SSB" use a notation of their own (/t͡ʃɹɪj/), and an r-coloured vowel is American.
const ipaRank = (accent: string, ipa: string): number => {
  if (/[ɚɝ]/.test(ipa)) return 5;
  if (/\bRP\b/.test(accent)) return 0;
  if (/\bSSB\b/.test(accent)) return 4;
  if (/\b(UK|British|GB)\b/.test(accent)) return 1;
  return /a1?=|\{\{a(ccent)?\|/.test(accent) ? 3 : 2;
};

// Entries whose first British line is a rare form ("breakfast") or in the SSB notation only ("exam").
const USUAL_IPA: Record<string, string> = { breakfast: "/ˈbɹɛk.fəst/", exam: "/ɪɡˈzam/" };

const ipaOf = async (word: string): Promise<string> => {
  const text = `${await english(word)}\n${SAME_ENTRY[word] && !/\{\{IPA\|en\|/.test(await english(word)) ? await english(SAME_ENTRY[word]) : ""}`;
  const spoken = [...text.matchAll(/\{\{IPA\|en\|([^{}]+)\}\}/g)].flatMap((match) => {
    const line = text.slice(text.lastIndexOf("\n", match.index) + 1, match.index);
    const parts = (match[1] ?? "").split("|");
    const accent = `${line} ${parts.filter((part) => /^a\d*=/.test(part)).join(" ")}`;
    const ipa = parts.find((part) => /^\/.+\/$/.test(part.trim()))?.trim();
    return ipa ? [{ ipa, rank: ipaRank(accent, ipa) }] : [];
  });
  const usual = spoken.find(({ ipa }) => ipa === USUAL_IPA[word]);
  const best = usual ?? [...spoken].sort((left, right) => left.rank - right.rank)[0];
  return best ? learnerIpa(best.ipa) : "";
};

const printCandidates = async (language: Deck["language"]) => {
  const rows = await Promise.all(
    topics.flatMap(({ key, pos, words }) =>
      words.map(async (word) => {
        const senses = (await translationText(word, pos))
          .split(/(?=\{\{(?:trans-top|checktrans-top))/)
          .slice(1)
          .map((part) => ({ sense: /\{\{(?:trans-top(?:-also)?)\|([^}]*)/.exec(part)?.[1] ?? "", words: wordsIn(part, language) }))
          .filter((sense) => sense.words.length > 0);
        return { topic: key, word, pos, senses };
      }),
    ),
  );
  console.log(JSON.stringify(rows, null, 1));
};

const build = async () => {
  const problems = new Problems();
  const levels = await levelsOf();
  const all = topics.flatMap(({ words }) => words);
  problems.check(new Set(all).size === all.length, "a word repeats");

  const entries = new Map<string, Entry>(
    await Promise.all(
      topics.flatMap(({ pos, words }) =>
        words.map(async (word): Promise<[string, Entry]> => {
          const level = levels.get(`${word}|${pos}`) ?? "";
          const ipa = await ipaOf(word);
          problems.check(LEVELS.includes(level), `${word} (${pos}): not in the CEFR-J profile`);
          problems.check(ipa !== "", `${word}: no pronunciation on Wiktionary`);
          return [word, { word, level, ipa }];
        }),
      ),
    ),
  );
  const levelAt = (word: string) => LEVELS.indexOf(entries.get(word)?.level ?? "");

  await Promise.all(
    translations.flatMap((translation) =>
      topics.flatMap(({ key, pos, words }) => {
        const { language, meanings } = translation;
        problems.check(Boolean(translation.topics[key]), `${language} topic ${key}: no title`);
        const taken = words.flatMap((word) => (meanings[word] ?? "").split(", ").map(plain));
        problems.check(new Set(taken).size === taken.length, `${language} topic ${key}: two words share a meaning (${taken.filter((word, index) => taken.indexOf(word) !== index).join(", ")})`);
        return words.map(async (word) => {
          const meaning = meanings[word];
          if (!problems.check(Boolean(meaning), `${language} ${word}: no meaning`)) return;
          const listed = new Set(wordsIn(await translationText(word, pos), language).map((listedWord) => spelled(listedWord, language)));
          const parts = (meaning ?? "").split(", ");
          const proven = await Promise.all(parts.map(async (part) => listed.has(spelled(translation.singulars?.[part] ?? part, language)) || (await isDefinedAs(part, word, language))));
          const article = translation.wikipedia?.[word];
          if (article) {
            const title = await wikipediaTitle(article, language);
            problems.check(spelled(title, language) === spelled(meaning ?? "", language), `${language} ${word}: "${meaning}" is not the Wikipedia title "${title}"`);
            return;
          }
          const missing = parts.filter((_, index) => !proven[index]);
          problems.check(missing.length === 0, `${language} ${word}: "${missing.join(", ")}" not among [${[...listed].slice(0, 30).join(", ")}]`);
        });
      }),
    ),
  );
  problems.stopIfAny("english-words");

  translations.forEach((translation) =>
    writeDeck({
      slug: `english-words-${translation.language}`,
      language: translation.language,
      exam: null,
      subject: "english",
      kind: "pair",
      title: translation.title,
      source: SOURCE,
      topics: topics.map(({ key, words }) => {
        const sorted = [...words].sort((a, b) => levelAt(a) - levelAt(b));
        const range = [...new Set([sorted[0], sorted.at(-1)].map((word) => entries.get(word ?? "")?.level ?? ""))].join("–");
        return {
          key,
          title: translation.topics[key] ?? key,
          range,
          items: sorted.map((word) => ({
            key: kebab(word),
            front: word,
            back: translation.meanings[word] ?? "",
            extra: `${entries.get(word)?.ipa ?? ""} · ${entries.get(word)?.level ?? ""}`,
          })),
        };
      }),
    }),
  );
  if (translations.length === 0) console.log([...entries.values()].map(({ word, level, ipa }) => `${word} ${ipa} ${level}`).join("\n"));
};

const candidates = process.argv.indexOf("--candidates");
if (candidates > 0) await printCandidates((process.argv[candidates + 1] ?? "de") as Deck["language"]);
else await build();
