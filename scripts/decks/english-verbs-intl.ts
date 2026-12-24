// The English irregular verbs deck for the site's other languages (english-irregular-verbs-<code>):
// the same verbs, forms and groups as the NMT deck that english-verbs.ts builds and checks
// (nmt-english-verbs.json), with the meaning in the page's language. Every meaning must be among
// that language's translations on the verb's English Wiktionary entry; one of a meaning's
// comma-separated alternatives is enough, as in the Ukrainian deck.
// Where the English entry leaves a language's verb out, the word's own entry may prove the meaning instead.
// Run after english-verbs.ts: npx tsx scripts/decks/english-verbs-intl.ts
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deckSchema, type Deck } from "../../src/data/decks/deck-schema";
import { languageSection, plain, translationsOfEnglish, wikitext } from "./wiki";
import { DECKS_DIR, writeDeck } from "./write-deck";

type Translation = {
  language: Exclude<Deck["language"], "uk">;
  title: string;
  topics: Record<string, string>;
  meanings: Record<string, string>;
};

const TRANSLATIONS_DIR = join(dirname(fileURLToPath(import.meta.url)), "english-verbs-intl");

// One JSON per language in english-verbs-intl/<code>.json: the deck title, the topic titles and the meanings.
const TRANSLATIONS: Translation[] = readdirSync(TRANSLATIONS_DIR)
  .filter((file) => file.endsWith(".json"))
  .sort()
  .map((file) => JSON.parse(readFileSync(join(TRANSLATIONS_DIR, file), "utf8")) as Translation);

// Wiktionary files Norwegian Bokmål translations under two codes: "nb", and the older "no" for Norwegian.
const WIKTIONARY_CODES: Partial<Record<Translation["language"], string[]>> = { nb: ["nb", "no"] };

const translationsOf = async (word: string, language: Translation["language"]): Promise<Set<string>> => {
  const sets = await Promise.all((WIKTIONARY_CODES[language] ?? [language]).map((code) => translationsOfEnglish(word, code)));
  return new Set(sets.flatMap((set) => [...set]));
};

// Wiktionary writes a Czech, Swedish or Norwegian reflexive verb as the linked verb plus a bare particle
// ("{{t+|cs|učit}} se", "{{t+|sv|lära}} sig"), so the particle is not part of the translation it lists.
const REFLEXIVE_PARTICLES: Partial<Record<Translation["language"], RegExp>> = { cs: / s[ei]$/, sv: / sig$/, nb: / seg$/ };

const withoutParticle = (word: string, language: Translation["language"]) => {
  const particle = REFLEXIVE_PARTICLES[language];
  return particle ? word.replace(particle, "") : word;
};

// A few English entries ("cut", "break", "rise", "stick", "tear") list only Norwegian nouns, but the Norwegian
// verb has its own English Wiktionary entry that defines it by the English one ("rive": "to [[tear]]").
const ENTRY_HEADINGS: Partial<Record<Translation["language"], string>> = { nb: "Norwegian Bokmål" };

const isDefinedAs = async (word: string, verb: string, language: Translation["language"]): Promise<boolean> => {
  const heading = ENTRY_HEADINGS[language];
  if (!heading) return false;
  const definitions = languageSection(await wikitext("en.wiktionary.org", word), heading).split("\n").filter((line) => /^#\s/.test(line));
  return definitions.some((line) => new RegExp(`\\[\\[${verb}\\]\\]`, "i").test(line));
};

const run = async () => {
  const base = deckSchema.parse(JSON.parse(readFileSync(join(DECKS_DIR, "nmt-english-verbs.json"), "utf8")));
  const items = base.topics.flatMap((topic) => topic.items);
  const missingTopics = TRANSLATIONS.flatMap((translation) =>
    base.topics.filter((topic) => !translation.topics[topic.key]).map((topic) => `${translation.language} topic ${topic.key}: no title`),
  );
  const wrongMeanings = await Promise.all(
    TRANSLATIONS.flatMap((translation) =>
      items.map(async (item) => {
        const meaning = translation.meanings[item.key];
        if (!meaning) return `${translation.language} ${item.front}: no meaning`;
        const found = await translationsOf(item.front, translation.language);
        const words = meaning.split(", ");
        const isListed = words.some((word) => found.has(withoutParticle(plain(word), translation.language)));
        const isProven = isListed || (await Promise.all(words.map((word) => isDefinedAs(word, item.front, translation.language)))).some(Boolean);
        return isProven
          ? null
          : `${translation.language} ${item.front}: none of "${meaning}" among [${[...found].slice(0, 30).join(", ")}]`;
      }),
    ),
  );
  const problems = [...missingTopics, ...wrongMeanings.filter((problem): problem is string => problem !== null)];
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  TRANSLATIONS.forEach((translation) =>
    writeDeck({
      slug: `english-irregular-verbs-${translation.language}`,
      language: translation.language,
      exam: null,
      subject: "english",
      kind: "verb",
      title: translation.title,
      source: base.source,
      topics: base.topics.map((topic) => ({
        ...topic,
        title: translation.topics[topic.key] ?? topic.title,
        items: topic.items.map((item) => ({ key: item.key, front: item.front, back: item.back, extra: translation.meanings[item.key] ?? "" })),
      })),
    }),
  );
};

await run();
