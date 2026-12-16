// The English irregular forms deck: src/data/decks/nmt-english-forms.json. Nouns with an
// irregular plural and adjectives with irregular degrees of comparison. Every form is checked on
// the English Wiktionary: the plural's own entry must say "plural of <noun>", the comparative's
// "comparative of <adjective>" and the superlative's "superlative of <adjective>". The Ukrainian
// meaning must be one of the Ukrainian translations of the word on its English Wiktionary entry.
// Run: npx tsx scripts/decks/english-forms.ts
import { Problems } from "./checks";
import { languageSection, pageUrl, plain, ukrainianOfEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "en.wiktionary.org";

// singular, plural(s), Ukrainian meaning.
type Noun = [singular: string, plural: string, meaning: string];

const NOUN_GROUPS: { key: string; title: string; items: Noun[] }[] = [
  {
    key: "vowel-change",
    title: "Множина зі зміною кореня і -en",
    items: [
      ["man", "men", "чоловік"],
      ["woman", "women", "жінка"],
      ["child", "children", "дитина"],
      ["foot", "feet", "нога"],
      ["tooth", "teeth", "зуб"],
      ["goose", "geese", "гуска"],
      ["mouse", "mice", "миша"],
      ["ox", "oxen", "віл"],
      ["person", "people", "людина"],
    ],
  },
  {
    key: "f-to-v",
    title: "Множина -f/-fe → -ves",
    items: [
      ["knife", "knives", "ніж"],
      ["wife", "wives", "дружина"],
      ["leaf", "leaves", "лист"],
      ["half", "halves", "половина"],
      ["wolf", "wolves", "вовк"],
      ["life", "lives", "життя"],
      ["shelf", "shelves", "полиця"],
      ["thief", "thieves", "злодій"],
    ],
  },
  {
    key: "foreign",
    title: "Множина -o → -oes і слова з латини та грецької",
    items: [
      ["potato", "potatoes", "картопля"],
      ["tomato", "tomatoes", "помідор"],
      ["hero", "heroes", "герой"],
      ["crisis", "crises", "криза"],
      ["analysis", "analyses", "аналіз"],
      ["phenomenon", "phenomena", "феномен"],
      ["criterion", "criteria", "критерій"],
      ["cactus", "cacti", "кактус"],
    ],
  },
];

// adjective, comparative, superlative, Ukrainian meaning.
type Adjective = [base: string, comparative: string, superlative: string, meaning: string];
const ADJECTIVES: Adjective[] = [
  ["good", "better", "best", "добрий"],
  ["bad", "worse", "worst", "поганий"],
  ["old", "elder", "eldest", "старий"],
  ["little", "less", "least", "маленький"],
  ["many", "more", "most", "багато"],
];

const english = async (word: string) => languageSection(await wikitext(SITE, word), "English");
// "{{plural of|en|child}}", "{{en-comparative of|bad}}", "{{en-superlative of|little#Adjective}}"
// and "{{inflection of|en|old||comd}}" all say the same thing.
const INFLECTION: Record<string, string> = { "comparative of": "comd", "superlative of": "supd" };
const says = (section: string, template: string, word: string) =>
  new RegExp(`\\{\\{(?:en-)?${template}\\|(?:en\\|)?(?:[^}|]*,)?${word}(?:[#,|}])`).test(section) ||
  (INFLECTION[template] !== undefined && new RegExp(`\\{\\{inflection of\\|en\\|${word}\\|[^}]*\\b${INFLECTION[template]}\\b`).test(section));

const run = async () => {
  const problems = new Problems();
  const meaningOk = async (word: string, meaning: string) => {
    const translations = await ukrainianOfEnglish(word);
    problems.check(translations.has(plain(meaning)), `${word}: "${meaning}" is not among its Ukrainian translations (${[...translations].slice(0, 8).join(", ")})`);
  };

  const nounTopics: BuiltTopic[] = await Promise.all(
    NOUN_GROUPS.map(async (group) => ({
      key: group.key,
      title: group.title,
      range: `${group.items.length} іменників`,
      items: await Promise.all(
        group.items.map(async ([singular, plural, meaning]) => {
          problems.check(says(await english(plural), "plural of", singular), `${plural}: its entry does not say "plural of ${singular}"`);
          await meaningOk(singular, meaning);
          return { key: `pl-${singular}`, front: singular, back: plural, extra: meaning };
        }),
      ),
    })),
  );

  const adjectives: BuiltTopic = {
    key: "comparison",
    title: "Неправильні ступені порівняння",
    range: `${ADJECTIVES.length} прикметників`,
    items: await Promise.all(
      ADJECTIVES.map(async ([base, comparative, superlative, meaning]) => {
        problems.check(says(await english(comparative), "comparative of", base), `${comparative}: its entry does not say "comparative of ${base}"`);
        problems.check(says(await english(superlative), "superlative of", base), `${superlative}: its entry does not say "superlative of ${base}"`);
        await meaningOk(base, meaning);
        return { key: `cmp-${base}`, front: base, back: `${comparative} — ${superlative}`, extra: meaning };
      }),
    ),
  };

  problems.stopIfAny("nmt-english-forms");
  writeDeck({
    slug: "nmt-english-forms",
    subject: "english",
    kind: "verb",
    title: "Неправильна множина і ступені порівняння",
    source: { label: "English Wiktionary: статті форм («plural of», «comparative of») і переклади українською", url: pageUrl(SITE, "Appendix:English irregular nouns") },
    topics: [...nounTopics, adjectives],
  });
};

await run();
