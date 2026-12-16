// The French and Spanish past participle decks: src/data/decks/nmt-french-participles.json and
// nmt-spanish-participles.json. The verbs and their Ukrainian meaning are our choice; each
// participle must be one its own Wiktionary page names as the participle of that verb (French:
// fr.wiktionary "{{fr-verbe-flexion|<verb>|…|pp=oui}}", Spanish: es.wiktionary
// "{{participio|<verb>}}"), or failing that the English Wiktionary's "past participle of". A meaning must be among the verb's Ukrainian translations on
// fr.wiktionary, reached through the verb's English definitions on en.wiktionary, or the Ukrainian
// Wiktionary page of the meaning must list the verb.
// Run: npx tsx scripts/decks/romance-participles.ts
import { kebab, pageUrl, plain, ukrainianThroughEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

type Verb = [verb: string, participle: string, meaning: string];
type Group = { key: string; title: string; verbs: Verb[] };

const FRENCH: Group[] = [
  {
    key: "u",
    title: "Причастя на -u",
    verbs: [
      ["avoir", "eu", "мати"], ["lire", "lu", "читати"], ["voir", "vu", "бачити"], ["venir", "venu", "приходити"], ["devenir", "devenu", "ставати"],
      ["revenir", "revenu", "повертатися"], ["tenir", "tenu", "тримати"], ["obtenir", "obtenu", "отримувати, одержувати"], ["pouvoir", "pu", "могти"],
      ["vouloir", "voulu", "хотіти"], ["savoir", "su", "знати"], ["devoir", "dû", "мусити, бути винним"], ["boire", "bu", "пити"], ["croire", "cru", "вірити"],
      ["connaître", "connu", "знати"], ["recevoir", "reçu", "отримувати, одержувати"], ["vivre", "vécu", "жити"], ["courir", "couru", "бігти, бігати"],
      ["battre", "battu", "бити"], ["plaire", "plu", "подобатися"],
    ],
  },
  {
    key: "i-is-it",
    title: "Причастя на -i, -is, -it",
    verbs: [
      ["dire", "dit", "казати, сказати"], ["écrire", "écrit", "писати"], ["faire", "fait", "робити"], ["conduire", "conduit", "вести, керувати"],
      ["construire", "construit", "будувати"], ["prendre", "pris", "брати"], ["apprendre", "appris", "вчити, вивчати"], ["comprendre", "compris", "розуміти"],
      ["mettre", "mis", "класти, ставити"], ["permettre", "permis", "дозволяти"], ["promettre", "promis", "обіцяти"], ["rire", "ri", "сміятися"],
      ["suivre", "suivi", "слідувати, іти за"],
    ],
  },
  {
    key: "other",
    title: "Інші причастя",
    verbs: [
      ["être", "été", "бути"], ["aller", "allé", "іти, йти"], ["naître", "né", "народжуватися"], ["mourir", "mort", "помирати, вмирати"],
      ["ouvrir", "ouvert", "відкривати, відчиняти"], ["offrir", "offert", "дарувати, пропонувати"], ["couvrir", "couvert", "покривати, накривати"],
      ["découvrir", "découvert", "відкривати"], ["souffrir", "souffert", "страждати"], ["peindre", "peint", "фарбувати, малювати"], ["craindre", "craint", "боятися"],
    ],
  },
];

const SPANISH: Group[] = [
  {
    key: "to",
    title: "Причастя на -to",
    verbs: [
      ["abrir", "abierto", "відкривати, відчиняти"], ["cubrir", "cubierto", "покривати, накривати"], ["descubrir", "descubierto", "відкривати"],
      ["escribir", "escrito", "писати"], ["describir", "descrito", "описувати"], ["morir", "muerto", "помирати, вмирати"], ["poner", "puesto", "класти, ставити"],
      ["componer", "compuesto", "складати"], ["suponer", "supuesto", "припускати"], ["proponer", "propuesto", "пропонувати"],
      ["volver", "vuelto", "повертатися"], ["devolver", "devuelto", "повертати"],
      ["envolver", "envuelto", "загортати, обгортати"], ["romper", "roto", "ламати, розбивати"], ["ver", "visto", "бачити"],
      ["freír", "frito", "смажити"], ["proveer", "provisto", "забезпечувати"],
    ],
  },
  { key: "cho-so", title: "Причастя на -cho і -so", verbs: [["decir", "dicho", "казати, сказати"], ["hacer", "hecho", "робити"], ["satisfacer", "satisfecho", "задовольняти"], ["imprimir", "impreso", "друкувати"]] },
];

const LANGUAGES = {
  french: {
    site: "fr.wiktionary.org",
    english: "French",
    groups: FRENCH,
    // The verb is any unnamed parameter and the participle any "pp…=oui" one: the template takes
    // them in any order ("{{fr-verbe-flexion|grp=3|venir|pp=oui}}", "…|mettre|grp=3|ppms=oui|…").
    isParticiple: (text: string, verb: string) =>
      [...text.matchAll(/\{\{fr-verbe-flexion\|([^}]*)\}\}/g)].some((match) => {
        const parameters = (match[1] ?? "").split("|");
        return parameters.includes(verb) && parameters.some((parameter) => /^pp\w*=oui$/.test(parameter));
      }),
    code: "fr",
    translations: (text: string) => new Set([...text.matchAll(/\{\{trad[+-]?\|uk\|([^|}]+)/g)].map((match) => plain(match[1] ?? ""))),
    slug: "nmt-french-participles",
    title: "Неправильні дієприкметники французьких дієслів (participe passé)",
    source: { label: "Wiktionary (fr): статті дієприкметників (participe passé)", url: pageUrl("fr.wiktionary.org", "Catégorie:Formes de verbes en français") },
  },
  spanish: {
    site: "es.wiktionary.org",
    english: "Spanish",
    groups: SPANISH,
    isParticiple: (text: string, verb: string) => new RegExp(`\\{\\{participio\\|${verb}[|}]`).test(text),
    code: "es",
    translations: () => new Set<string>(),
    slug: "nmt-spanish-participles",
    title: "Неправильні дієприкметники іспанських дієслів (participio)",
    source: { label: "Wiktionary (es): статті дієприкметників (participio)", url: pageUrl("es.wiktionary.org", "Categoría:ES:Participios") },
  },
} as const;

const build = async (language: keyof typeof LANGUAGES) => {
  const config = LANGUAGES[language];
  const problems: string[] = [];
  const topics: BuiltTopic[] = [];
  for (const group of config.groups) {
    const items: BuiltTopic["items"] = [];
    for (const [verb, participle, meaning] of group.verbs) {
      // The English Wiktionary is the second witness: "{{past participle of|es|morir}}".
      const english = async () => new RegExp(`\\{\\{past participle of\\|${config.code}\\|${verb}[|}]`).test(await wikitext("en.wiktionary.org", participle));
      if (!config.isParticiple(await wikitext(config.site, participle), verb) && !(await english())) problems.push(`${language} ${verb}: "${participle}" is not its participle on ${config.site}`);
      const own = config.translations(await (language === "french" ? wikitext(config.site, verb) : Promise.resolve("")));
      const words = meaning.split(", ").map(plain);
      const found = words.some((word) => own.has(word));
      const through = found ? new Set<string>() : await ukrainianThroughEnglish(verb, config.english);
      // Last, the other way round: the Ukrainian Wiktionary page of the meaning lists the verb.
      const back = async () => {
        const pages = await Promise.all(words.map((word) => wikitext("uk.wiktionary.org", word)));
        return pages.some((page) => new RegExp(`\\|${config.code}=[^\\n]*\\[\\[${verb}\\]\\]`).test(page));
      };
      if (!found && !words.some((word) => through.has(word)) && !(await back())) problems.push(`${language} ${verb}: none of "${meaning}" among [${[...own, ...through].join(", ")}]`);
      items.push({ key: kebab(verb), front: verb, back: participle, extra: meaning });
    }
    topics.push({ key: group.key, title: group.title, range: `${items.length} дієслів`, items });
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    return false;
  }
  writeDeck({ slug: config.slug, subject: language, kind: "verb", title: config.title, source: config.source, topics });
  return true;
};

const only = process.argv[2] as keyof typeof LANGUAGES | undefined;
const results = [];
for (const language of only ? [only] : (Object.keys(LANGUAGES) as (keyof typeof LANGUAGES)[])) results.push(await build(language));
if (results.includes(false)) process.exit(1);
