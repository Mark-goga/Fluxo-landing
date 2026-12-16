// The German articles deck: src/data/decks/nmt-german-articles.json. Everyday nouns with their
// article, many of them a different gender than in Ukrainian (das Mädchen, die Sonne, der Mond).
// The gender is read from the noun's German Wiktionary entry (Genus=m/f/n); the Ukrainian meaning
// must be a Ukrainian translation of one of the English words the English Wiktionary gives for
// the noun (wiki.ts ukrainianThroughEnglish).
// Run: npx tsx scripts/decks/german-articles.ts
import { Problems } from "./checks";
import { pageUrl, plain, ukrainianThroughEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const ARTICLE = { m: "der", f: "die", n: "das" } as const;
type Gender = keyof typeof ARTICLE;

// noun, gender, Ukrainian meaning.
type Noun = [noun: string, gender: Gender, meaning: string];

const GROUPS: { key: string; title: string; items: Noun[] }[] = [
  {
    key: "home-people",
    title: "Люди, дім і школа",
    items: [
      ["Mädchen", "n", "дівчина"],
      ["Kind", "n", "дитина"],
      ["Mann", "m", "чоловік"],
      ["Frau", "f", "жінка"],
      ["Freund", "m", "друг"],
      ["Lehrer", "m", "вчитель"],
      ["Schule", "f", "школа"],
      ["Buch", "n", "книга"],
      ["Zeitung", "f", "газета"],
      ["Haus", "n", "будинок"],
      ["Wohnung", "f", "помешкання"],
      ["Zimmer", "n", "кімната"],
      ["Tür", "f", "двері"],
      ["Fenster", "n", "вікно"],
      ["Tisch", "m", "стіл"],
      ["Stuhl", "m", "стілець"],
      ["Bett", "n", "ліжко"],
      ["Uhr", "f", "годинник"],
      ["Auto", "n", "автомобіль"],
      ["Stadt", "f", "місто"],
    ],
  },
  {
    key: "nature-food",
    title: "Природа, тварини і їжа",
    items: [
      ["Sonne", "f", "сонце"],
      ["Mond", "m", "місяць"],
      ["Baum", "m", "дерево"],
      ["Blume", "f", "квітка"],
      ["Wasser", "n", "вода"],
      ["Meer", "n", "море"],
      ["Hund", "m", "собака"],
      ["Katze", "f", "кіт"],
      ["Pferd", "n", "кінь"],
      ["Vogel", "m", "птах"],
      ["Apfel", "m", "яблуко"],
      ["Brot", "n", "хліб"],
      ["Käse", "m", "сир"],
      ["Milch", "f", "молоко"],
      ["Fleisch", "n", "м'ясо"],
      ["Ei", "n", "яйце"],
      ["Gabel", "f", "виделка"],
      ["Löffel", "m", "ложка"],
      ["Kopf", "m", "голова"],
      ["Hand", "f", "рука"],
    ],
  },
];

const run = async () => {
  const problems = new Problems();
  const topics: BuiltTopic[] = await Promise.all(
    GROUPS.map(async (group) => ({
      key: group.key,
      title: group.title,
      range: `${group.items.length} іменників`,
      items: await Promise.all(
        group.items.map(async ([noun, gender, meaning]) => {
          const entry = await wikitext("de.wiktionary.org", noun);
          const genders = new Set([...entry.matchAll(/\|Genus=([mfn])\b/g)].map((match) => match[1]));
          problems.check(genders.size === 1 && genders.has(gender), `${noun}: German Wiktionary gives Genus ${[...genders].join("/") || "none"}, not ${gender}`);
          const translations = await ukrainianThroughEnglish(noun, "German");
          problems.check(translations.has(plain(meaning)), `${noun}: "${meaning}" is not among ${[...translations].slice(0, 10).join(", ")}`);
          return { key: `de-${noun.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")}`, front: noun, back: ARTICLE[gender], extra: `${ARTICLE[gender]} ${noun} — ${meaning}` };
        }),
      ),
    })),
  );
  problems.stopIfAny("nmt-german-articles");
  writeDeck({
    slug: "nmt-german-articles",
    subject: "german",
    kind: "pair",
    title: "Артиклі німецьких іменників: der, die, das",
    source: { label: "Wiktionary (de): рід іменника (Genus); переклад — через English Wiktionary", url: pageUrl("de.wiktionary.org", "Verzeichnis:Deutsch/Substantive") },
    topics,
  });
};

await run();
