// The English irregular verbs deck: src/data/decks/nmt-english-verbs.json.
// The verbs and their Ukrainian meaning are our choice (the verbs a school list carries); every
// past form and past participle must be one Wiktionary's "English irregular verbs" appendix gives,
// and every meaning must be among the Ukrainian translations of the verb's Wiktionary entry.
// Run: npx tsx scripts/decks/english-verbs.ts
import { kebab, pageUrl, plain, ukrainianOfEnglish, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "en.wiktionary.org";
const APPENDIX = "Appendix:English irregular verbs";

// infinitive, past, participle, Ukrainian meaning. A slash keeps both forms the appendix allows
// (British first); a meaning's alternatives are split by commas, and one of them must be found.
const VERBS: [string, string, string, string][] = [
  ["be", "was/were", "been", "бути"],
  ["beat", "beat", "beaten", "бити"],
  ["become", "became", "become", "ставати"],
  ["begin", "began", "begun", "починати"],
  ["bend", "bent", "bent", "згинати, гнути"],
  ["bite", "bit", "bitten", "кусати"],
  ["bleed", "bled", "bled", "кровоточити"],
  ["blow", "blew", "blown", "дути"],
  ["break", "broke", "broken", "ламати"],
  ["bring", "brought", "brought", "приносити"],
  ["build", "built", "built", "будувати"],
  ["burn", "burnt/burned", "burnt/burned", "горіти, палити"],
  ["buy", "bought", "bought", "купувати"],
  ["catch", "caught", "caught", "ловити"],
  ["choose", "chose", "chosen", "вибирати, обирати"],
  ["come", "came", "come", "приходити"],
  ["cost", "cost", "cost", "коштувати"],
  ["cut", "cut", "cut", "різати"],
  ["dig", "dug", "dug", "копати"],
  ["do", "did", "done", "робити"],
  ["draw", "drew", "drawn", "малювати"],
  ["dream", "dreamt/dreamed", "dreamt/dreamed", "мріяти"],
  ["drink", "drank", "drunk", "пити"],
  ["drive", "drove", "driven", "водити, керувати"],
  ["eat", "ate", "eaten", "їсти"],
  ["fall", "fell", "fallen", "падати"],
  ["feed", "fed", "fed", "годувати"],
  ["feel", "felt", "felt", "відчувати"],
  ["fight", "fought", "fought", "битися"],
  ["find", "found", "found", "знаходити"],
  ["fly", "flew", "flown", "літати"],
  ["forbid", "forbade", "forbidden", "забороняти"],
  ["forget", "forgot", "forgotten", "забувати"],
  ["forgive", "forgave", "forgiven", "прощати, пробачати"],
  ["freeze", "froze", "frozen", "замерзати"],
  ["get", "got", "got", "отримувати, одержувати"],
  ["give", "gave", "given", "давати"],
  ["go", "went", "gone", "іти, йти"],
  ["grow", "grew", "grown", "рости"],
  ["hang", "hung", "hung", "вішати, висіти"],
  ["have", "had", "had", "мати"],
  ["hear", "heard", "heard", "чути"],
  ["hide", "hid", "hidden", "ховати"],
  ["hit", "hit", "hit", "ударяти, вдаряти, бити"],
  ["hold", "held", "held", "тримати"],
  ["hurt", "hurt", "hurt", "ранити, поранити, боліти"],
  ["keep", "kept", "kept", "тримати, зберігати"],
  ["know", "knew", "known", "знати"],
  ["lay", "laid", "laid", "класти"],
  ["lead", "led", "led", "вести"],
  ["learn", "learnt/learned", "learnt/learned", "вчити, вивчати"],
  ["leave", "left", "left", "залишати, покидати"],
  ["lend", "lent", "lent", "позичати"],
  ["let", "let", "let", "дозволяти, пускати"],
  ["lie", "lay", "lain", "лежати"],
  ["light", "lit", "lit", "запалювати"],
  ["lose", "lost", "lost", "губити, втрачати"],
  ["make", "made", "made", "робити"],
  ["mean", "meant", "meant", "означати"],
  ["meet", "met", "met", "зустрічати"],
  ["pay", "paid", "paid", "платити"],
  ["put", "put", "put", "класти"],
  ["read", "read", "read", "читати"],
  ["ride", "rode", "ridden", "їздити"],
  ["ring", "rang", "rung", "дзвонити"],
  ["rise", "rose", "risen", "підніматися, вставати"],
  ["run", "ran", "run", "бігти, бігати"],
  ["say", "said", "said", "казати, сказати"],
  ["see", "saw", "seen", "бачити"],
  ["sell", "sold", "sold", "продавати"],
  ["send", "sent", "sent", "посилати, надсилати"],
  ["set", "set", "set", "ставити, встановлювати"],
  ["shake", "shook", "shaken", "трясти"],
  ["shine", "shone", "shone", "світити, сяяти"],
  ["shoot", "shot", "shot", "стріляти"],
  ["show", "showed", "shown", "показувати"],
  ["shut", "shut", "shut", "зачиняти, закривати"],
  ["sing", "sang", "sung", "співати"],
  ["sink", "sank", "sunk", "тонути"],
  ["sit", "sat", "sat", "сидіти"],
  ["sleep", "slept", "slept", "спати"],
  ["smell", "smelt/smelled", "smelt/smelled", "пахнути, нюхати"],
  ["speak", "spoke", "spoken", "говорити, розмовляти"],
  ["spend", "spent", "spent", "витрачати, проводити"],
  ["spread", "spread", "spread", "поширювати, розповсюджувати"],
  ["stand", "stood", "stood", "стояти"],
  ["steal", "stole", "stolen", "красти"],
  ["stick", "stuck", "stuck", "приклеювати, клеїти"],
  ["swear", "swore", "sworn", "клястися, присягати"],
  ["sweep", "swept", "swept", "мести, підмітати"],
  ["swim", "swam", "swum", "плавати"],
  ["take", "took", "taken", "брати"],
  ["teach", "taught", "taught", "навчати, вчити"],
  ["tear", "tore", "torn", "рвати"],
  ["tell", "told", "told", "розповідати, казати"],
  ["think", "thought", "thought", "думати"],
  ["throw", "threw", "thrown", "кидати"],
  ["understand", "understood", "understood", "розуміти"],
  ["wake", "woke", "woken", "прокидатися, будити"],
  ["wear", "wore", "worn", "носити"],
  ["win", "won", "won", "перемагати, вигравати"],
  ["write", "wrote", "written", "писати"],
];

// The appendix row of a verb: "''[[go]] went gone''" -> ["went"], ["gone"].
const appendixForms = (text: string): Map<string, { past: Set<string>; participle: Set<string> }> => {
  const rows = new Map<string, { past: Set<string>; participle: Set<string> }>();
  text
    .split("\n")
    // A row opens with "|''[[verb]]"; its compounds follow on lines of their own (":''[[become]]").
    .filter((line) => line.startsWith("|''[[") || line.startsWith(":''[["))
    .forEach((line) => {
      const body = line
        .replace(/<!--.*?-->/g, "")
        .replace(/<sup>.*?<\/sup>/g, "")
        .replace(/\([^)]*\)/g, " ")
        .replace(/''/g, "")
        .replace(/^[|:]/, "");
      const verb = body.match(/^\[\[([^\]|]+)/)?.[1];
      const forms = body.replace(/^\[\[[^\]]+\]\]/, "").replace(/\[\[([^\]|]+)\|?[^\]]*\]\]/g, "$1").trim().split(/\s+/);
      if (!verb || forms.length < 2) return;
      const split = (form: string) => form.split("/").map((part) => part.replace(/^\*/, ""));
      const entry = rows.get(verb) ?? { past: new Set<string>(), participle: new Set<string>() };
      split(forms[0] ?? "").forEach((form) => entry.past.add(form));
      split(forms[1] ?? "").forEach((form) => entry.participle.add(form));
      rows.set(verb, entry);
    });
  return rows;
};

const run = async () => {
  const forms = appendixForms(await wikitext(SITE, APPENDIX));
  const problems: string[] = [];
  const items = await Promise.all(
    VERBS.map(async ([verb, past, participle, meaning]) => {
      const row = forms.get(verb);
      if (!row) problems.push(`${verb}: not in the appendix`);
      past.split("/").filter((form) => !row?.past.has(form)).forEach((form) => problems.push(`${verb}: past "${form}" not in [${[...(row?.past ?? [])].join(", ")}]`));
      participle.split("/").filter((form) => !row?.participle.has(form)).forEach((form) => problems.push(`${verb}: participle "${form}" not in [${[...(row?.participle ?? [])].join(", ")}]`));
      const translations = await ukrainianOfEnglish(verb);
      const found = meaning.split(", ").filter((word) => translations.has(plain(word)));
      if (!found.length) problems.push(`${verb}: none of "${meaning}" among [${[...translations].slice(0, 30).join(", ")}]`);
      return { verb, past, participle, meaning };
    }),
  );
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  // Grouped the way the forms are learnt: all three alike, the last two alike, all different.
  const same = (a: string, b: string) => a === b;
  const groups: { key: string; title: string; test: (item: (typeof items)[number]) => boolean }[] = [
    { key: "aaa", title: "Усі три форми однакові", test: (item) => same(item.verb, item.past) && same(item.past, item.participle) },
    { key: "aba", title: "Перша і третя форми однакові", test: (item) => !same(item.verb, item.past) && same(item.verb, item.participle) },
    { key: "abb", title: "Друга і третя форми однакові", test: (item) => !same(item.verb, item.past) && same(item.past, item.participle) },
    { key: "abc", title: "Усі три форми різні", test: (item) => !same(item.past, item.participle) && !same(item.verb, item.participle) },
  ];
  const topics: BuiltTopic[] = groups.flatMap((group) => {
    const members = items.filter(group.test);
    const chunks = Math.ceil(members.length / 20);
    const size = Math.ceil(members.length / chunks);
    return Array.from({ length: chunks }, (_, index) => {
      const part = members.slice(index * size, (index + 1) * size);
      return {
        key: chunks > 1 ? `${group.key}-${index + 1}` : group.key,
        title: chunks > 1 ? `${group.title}, частина ${index + 1}` : group.title,
        range: `${part[0]?.verb} – ${part.at(-1)?.verb}`,
        items: part.map((item) => ({ key: kebab(item.verb), front: item.verb, back: `${item.past} — ${item.participle}`, extra: item.meaning })),
      };
    });
  });
  writeDeck({
    slug: "nmt-english-verbs",
    subject: "english",
    kind: "verb",
    title: "Неправильні дієслова англійської мови",
    source: { label: "Wiktionary: Appendix:English irregular verbs", url: pageUrl(SITE, APPENDIX) },
    topics,
  });
};

await run();
