// The German strong and irregular verbs deck: src/data/decks/nmt-german-verbs.json.
// The verbs, their vowel group and Ukrainian meaning are our choice; the forms are taken from
// each verb's German Wiktionary entry (its "Deutsch Verb Übersicht" table: Präteritum, Partizip II
// and the auxiliary of the Perfekt), and the meaning must be among the entry's Ukrainian
// translations, among the Ukrainian translations of its English glosses, or the Ukrainian
// Wiktionary must give the verb as the meaning's German translation. Run: npx tsx scripts/decks/german-verbs.ts
import { kebab, pageUrl, plain, ukrainianThroughEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "de.wiktionary.org";

// The verbs by the vowel change a learner memorises them by.
const GROUPS: { key: string; title: string; verbs: [string, string][] }[] = [
  {
    key: "ei-ie-ie",
    title: "ei — ie — ie",
    verbs: [["bleiben", "залишатися"], ["schreiben", "писати"], ["steigen", "підніматися"], ["scheinen", "світити, здаватися"], ["schweigen", "мовчати"], ["leihen", "позичати"], ["treiben", "гнати"]],
  },
  { key: "ei-i-i", title: "ei — i — i", verbs: [["schneiden", "різати"], ["greifen", "схоплювати, хапати"], ["reiten", "їздити верхи, скакати"], ["streiten", "сперечатися"], ["leiden", "страждати"]] },
  {
    key: "i-a-u",
    title: "i — a — u",
    verbs: [["finden", "знаходити"], ["singen", "співати"], ["trinken", "пити"], ["beginnen", "починати"], ["schwimmen", "плавати"], ["gewinnen", "вигравати, перемагати"], ["springen", "стрибати"], ["sinken", "тонути"]],
  },
  { key: "e-a-e", title: "e — a — e", verbs: [["geben", "давати"], ["sehen", "бачити"], ["lesen", "читати"], ["essen", "їсти"], ["vergessen", "забувати"], ["treten", "ступати, наступати"]] },
  {
    key: "e-a-o",
    title: "e — a — o",
    verbs: [["sprechen", "говорити"], ["helfen", "допомагати"], ["nehmen", "брати"], ["treffen", "зустрічати"], ["werfen", "кидати"], ["sterben", "помирати"], ["brechen", "ламати"], ["stehlen", "красти"]],
  },
  {
    key: "a-ie-a",
    title: "a — ie — a та подібні",
    verbs: [["schlafen", "спати"], ["fallen", "падати"], ["halten", "тримати"], ["lassen", "залишати, дозволяти"], ["laufen", "бігти, бігати"], ["rufen", "кликати"], ["heißen", "називатися"], ["fangen", "ловити"]],
  },
  { key: "a-u-a", title: "a — u — a", verbs: [["fahren", "їхати"], ["tragen", "носити"], ["waschen", "мити, прати"], ["wachsen", "рости"], ["schlagen", "бити"], ["laden", "завантажувати, вантажити"]] },
  {
    key: "ie-o-o",
    title: "ie — o — o",
    verbs: [["fliegen", "літати"], ["ziehen", "тягнути"], ["verlieren", "губити, втрачати"], ["schließen", "зачиняти, закривати"], ["fließen", "текти"], ["verbieten", "забороняти"], ["bieten", "пропонувати"], ["frieren", "мерзнути, замерзати"]],
  },
  {
    key: "special",
    title: "Неправильні й особливі",
    verbs: [
      ["sein", "бути"], ["haben", "мати"], ["werden", "ставати"], ["gehen", "іти, йти"], ["kommen", "приходити"], ["tun", "робити"], ["stehen", "стояти"], ["sitzen", "сидіти"], ["liegen", "лежати"],
      ["bitten", "просити"], ["bringen", "приносити"], ["denken", "думати"], ["kennen", "знати"], ["nennen", "називати"], ["rennen", "бігти, мчати"], ["wissen", "знати"],
    ],
  },
];

const field = (table: string, name: string) => table.match(new RegExp(`\\|\\s*${name}\\s*=\\s*([^|\\n}]+)`))?.[1]?.trim() ?? "";

const run = async () => {
  const problems: string[] = [];
  const topics: BuiltTopic[] = [];
  for (const group of GROUPS) {
    const items: BuiltTopic["items"] = [];
    for (const [verb, meaning] of group.verbs) {
      const text = await wikitext(SITE, verb);
      const table = text.match(/\{\{Deutsch Verb Übersicht[\s\S]*?\n\}\}/)?.[0] ?? "";
      const past = field(table, "Präteritum_ich");
      const participle = field(table, "Partizip II");
      const auxiliary = field(table, "Hilfsverb");
      if (!past || !participle || !auxiliary) problems.push(`${verb}: no forms (${past}|${participle}|${auxiliary})`);
      // Common words keep their translations on a subpage, "gehen (Übersetzungen)".
      const ukrainian = (page: string) => [...page.matchAll(/\{\{Ü\|uk\|(?:\[\[)?([^\]|}]+)/g)].map((match) => plain(match[1] ?? ""));
      const own = new Set([...ukrainian(text), ...ukrainian(await wikitext(SITE, `${verb} (Übersetzungen)`))]);
      const wanted = meaning.split(", ").map(plain);
      const through = wanted.some((word) => own.has(word)) ? new Set<string>() : await ukrainianThroughEnglish(verb, "German");
      // Last, the other way round: the Ukrainian Wiktionary page of the meaning lists the verb as its German translation.
      const back = async () => {
        const pages = await Promise.all(wanted.map((word) => wikitext("uk.wiktionary.org", word)));
        return pages.some((page) => new RegExp(`\\|de=[^\\n]*\\[\\[${verb}\\]\\]`).test(page));
      };
      if (!wanted.some((word) => own.has(word) || through.has(word)) && !(await back())) problems.push(`${verb}: none of "${meaning}" among [${[...own, ...through].join(", ")}]`);
      const perfect = `${auxiliary === "sein" ? "ist" : "hat"} ${participle}`;
      items.push({ key: kebab(verb), front: verb, back: `${past} — ${perfect}`, extra: meaning });
    }
    topics.push({ key: group.key, title: group.title, range: `${items[0]?.front} – ${items.at(-1)?.front}`, items });
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  writeDeck({
    slug: "nmt-german-verbs",
    subject: "german",
    kind: "verb",
    title: "Сильні й неправильні дієслова німецької мови",
    source: { label: "Wiktionary (de): статті дієслів, таблиця «Deutsch Verb Übersicht»", url: pageUrl(SITE, "Verzeichnis:Deutsch/Unregelmäßige Verben") },
    topics,
  });
};

await run();
