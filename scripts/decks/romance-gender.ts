// The French and Spanish noun gender decks: src/data/decks/nmt-french-gender.json and
// nmt-spanish-gender.json. Nouns whose gender a Ukrainian speaker gets wrong (le problème,
// la radio, el problema, la leche). The gender is read from the noun's entry on the French or
// Spanish Wiktionary. On the Spanish Wiktionary every noun section must give the same gender, so a
// noun also used in the other gender is refused. The French Wiktionary puts homonyms in later noun
// sections ("le radio", the radiologist, after "la radio"), so there the first noun section, the
// word's main meaning, decides. The Ukrainian meaning must be a Ukrainian translation
// of one of the English words the English Wiktionary gives for the noun.
// Run: npx tsx scripts/decks/romance-gender.ts
import { Problems } from "./checks";
import { pageUrl, plain, ukrainianThroughEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";
import type { Deck } from "../../src/data/decks/deck-schema";

type Gender = "m" | "f";
type Noun = [noun: string, gender: Gender, meaning: string];

type Language = {
  slug: string;
  subject: Deck["subject"];
  title: string;
  site: string;
  english: string;
  articles: Record<Gender, string>;
  // Every gender the entry's noun sections give.
  genders: (entry: string) => string[];
  index: string;
  groups: { key: string; title: string; items: Noun[] }[];
};

// fr.wiktionary: the first "=== {{S|nom|fr}} ===" and its head line "'''problème''' {{pron|…|fr}} {{m}}".
const frenchGenders = (entry: string): string[] =>
  entry
    .split(/^===\s*\{\{S\|nom\|fr/m)
    .slice(1, 2)
    .map((section) => section.split("\n").find((line) => line.startsWith("'''"))?.match(/\{\{(m|f|mf|e|genre \?)\}\}/)?.[1] ?? "none");

// es.wiktionary: "=== {{sustantivo masculino|es}} ===" or "{{sustantivo masculino y femenino|es}}".
const spanishGenders = (entry: string): string[] =>
  [...entry.matchAll(/^={3,4}\s*\{\{sustantivo ([a-z ]+)\|es[^}]*\}\}/gm)].map((match) =>
    match[1] === "masculino" ? "m" : match[1] === "femenino" ? "f" : (match[1] ?? "none"),
  );

const LANGUAGES: Language[] = [
  {
    slug: "nmt-french-gender",
    subject: "french",
    title: "Рід французьких іменників: le чи la",
    site: "fr.wiktionary.org",
    english: "French",
    articles: { m: "le", f: "la" },
    genders: frenchGenders,
    index: "Wiktionnaire:Page d’accueil",
    groups: [
      {
        key: "masculine",
        title: "Чоловічий рід, хоч закінчуються на -e",
        items: [
          ["problème", "m", "проблема"],
          ["musée", "m", "музей"],
          ["verre", "m", "скло"],
          ["silence", "m", "тиша"],
          ["groupe", "m", "група"],
          ["légume", "m", "овоч"],
          ["modèle", "m", "модель"],
          ["système", "m", "система"],
          ["squelette", "m", "скелет"],
          ["beurre", "m", "масло"],
        ],
      },
      {
        key: "feminine",
        title: "Жіночий рід",
        items: [
          ["plage", "f", "пляж"],
          ["fin", "f", "кінець"],
          ["mer", "f", "море"],
          ["peur", "f", "страх"],
          ["dent", "f", "зуб"],
          ["forêt", "f", "ліс"],
          ["maison", "f", "будинок"],
          ["radio", "f", "радіо"],
          ["voiture", "f", "автомобіль"],
          ["chanson", "f", "пісня"],
        ],
      },
    ],
  },
  {
    slug: "nmt-spanish-gender",
    subject: "spanish",
    title: "Рід іспанських іменників: el чи la",
    site: "es.wiktionary.org",
    english: "Spanish",
    articles: { m: "el", f: "la" },
    genders: spanishGenders,
    index: "Wikcionario:Portada",
    groups: [
      {
        key: "masculine",
        title: "Чоловічий рід на -a",
        items: [
          ["problema", "m", "проблема"],
          ["día", "m", "день"],
          ["mapa", "m", "карта"],
          ["poema", "m", "вірш"],
          ["sistema", "m", "система"],
          ["idioma", "m", "мова"],
          ["tema", "m", "тема"],
          ["clima", "m", "клімат"],
          ["programa", "m", "програма"],
          ["sofá", "m", "диван"],
        ],
      },
      {
        key: "feminine",
        title: "Жіночий рід на -o, -e і приголосний",
        items: [
          ["foto", "f", "фотографія"],
          ["miel", "f", "мед"],
          ["sangre", "f", "кров"],
          ["flor", "f", "квітка"],
          ["sal", "f", "сіль"],
          ["leche", "f", "молоко"],
          ["nariz", "f", "ніс"],
          ["piel", "f", "шкіра"],
          ["calle", "f", "вулиця"],
          ["noche", "f", "ніч"],
        ],
      },
    ],
  },
];

const build = async (language: Language) => {
  const problems = new Problems();
  const topics: BuiltTopic[] = await Promise.all(
    language.groups.map(async (group) => ({
      key: group.key,
      title: group.title,
      range: `${group.items.length} іменників`,
      items: await Promise.all(
        group.items.map(async ([noun, gender, meaning]) => {
          const genders = new Set(language.genders(await wikitext(language.site, noun)));
          problems.check(genders.size === 1 && genders.has(gender), `${noun}: ${language.site} gives ${[...genders].join("/") || "no noun section"}, not ${gender}`);
          const translations = await ukrainianThroughEnglish(noun, language.english);
          problems.check(translations.has(plain(meaning)), `${noun}: "${meaning}" is not among ${[...translations].slice(0, 10).join(", ")}`);
          return { key: `${group.key}-${noun.normalize("NFD").replace(/[̀-ͯ]/g, "")}`, front: noun, back: language.articles[gender], extra: `${language.articles[gender]} ${noun} — ${meaning}` };
        }),
      ),
    })),
  );
  problems.stopIfAny(language.slug);
  writeDeck({
    slug: language.slug,
    subject: language.subject,
    kind: "pair",
    title: language.title,
    source: { label: `Wiktionary (${language.site.slice(0, 2)}): рід іменника; переклад — через English Wiktionary`, url: pageUrl(language.site, language.index) },
    topics,
  });
};

await LANGUAGES.reduce(async (previous, language) => {
  await previous;
  await build(language);
}, Promise.resolve());
