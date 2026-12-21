// The English irregular verbs deck for the site's other languages (english-irregular-verbs-<code>):
// the same verbs, forms and groups as the NMT deck that english-verbs.ts builds and checks
// (nmt-english-verbs.json), with the meaning in the page's language. Every meaning must be among
// that language's translations on the verb's English Wiktionary entry; one of a meaning's
// comma-separated alternatives is enough, as in the Ukrainian deck.
// Run after english-verbs.ts: npx tsx scripts/decks/english-verbs-intl.ts
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deckSchema, type Deck } from "../../src/data/decks/deck-schema";
import { plain, translationsOfEnglish } from "./wiki";
import { BACKEND_DECKS_DIR, writeDeck } from "./write-deck";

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

// Wiktionary writes a Czech reflexive verb as the linked verb plus a bare particle ("{{t+|cs|učit}} se"),
// so the particle is not part of the translation it lists.
const REFLEXIVE_PARTICLES: Partial<Record<Translation["language"], RegExp>> = { cs: / s[ei]$/ };

const withoutParticle = (word: string, language: Translation["language"]) => {
  const particle = REFLEXIVE_PARTICLES[language];
  return particle ? word.replace(particle, "") : word;
};

const run = async () => {
  const base = deckSchema.parse(JSON.parse(readFileSync(join(BACKEND_DECKS_DIR, "nmt-english-verbs.json"), "utf8")));
  const items = base.topics.flatMap((topic) => topic.items);
  const missingTopics = TRANSLATIONS.flatMap((translation) =>
    base.topics.filter((topic) => !translation.topics[topic.key]).map((topic) => `${translation.language} topic ${topic.key}: no title`),
  );
  const wrongMeanings = await Promise.all(
    TRANSLATIONS.flatMap((translation) =>
      items.map(async (item) => {
        const meaning = translation.meanings[item.key];
        if (!meaning) return `${translation.language} ${item.front}: no meaning`;
        const found = await translationsOfEnglish(item.front, translation.language);
        return meaning.split(", ").some((word) => found.has(withoutParticle(plain(word), translation.language)))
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
