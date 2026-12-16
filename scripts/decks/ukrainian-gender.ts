// The noun gender deck: src/data/decks/nmt-ukrainian-gender.json. Nouns whose gender the NMT
// asks because it is easy to get wrong: nouns ending in a soft consonant (біль, мозоль) and
// indeclinable loanwords (кенгуру, кашне, авеню). The gender comes from the dictionary of the
// Ukrainian language (СУМ) on slovnyk.ua: every entry of the word there must give one gender
// ("СТЕП, у, ч."; "МОЗО́ЛЯ, ж. і МОЗО́ЛЬ, ч." gives two and is refused). Wiktionary is the second
// opinion: when its Ukrainian entry ({{імен uk 2*a m …}}) or the English Wiktionary's Ukrainian
// head ({{uk-noun|…<M…>}}) gives a gender, it must be the same.
// Run: npx tsx scripts/decks/ukrainian-gender.ts
import { Problems } from "./checks";
import { languageSection, webText, wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const GENDER = { m: "чоловічий рід", f: "жіночий рід", n: "середній рід" } as const;
type Gender = keyof typeof GENDER;

// word, gender, and for a word with homonyms the meaning the card asks about plus a stem its
// dictionary definition must contain.
type Noun = [word: string, gender: Gender, meaning?: string, stem?: string];

const GROUPS: { key: string; title: string; items: Noun[] }[] = [
  {
    key: "soft-ending",
    title: "Іменники з м'яким приголосним і шиплячим у кінці",
    items: [
      ["біль", "m", "відчуття фізичного страждання", "страждан"],
      ["нежить", "m"],
      ["тюль", "m"],
      ["шампунь", "m"],
      ["ячмінь", "m"],
      ["полин", "m"],
      ["лебідь", "m"],
      ["ступінь", "m"],
      ["степ", "m"],
      ["розпач", "m"],
      ["шинель", "f"],
      ["розкіш", "f"],
      ["путь", "f"],
      ["сіль", "f"],
      ["тінь", "f"],
      ["подорож", "f"],
      ["бандероль", "f"],
      ["вуаль", "f"],
      ["медаль", "f"],
      ["гусінь", "f"],
    ],
  },
  {
    key: "indeclinable",
    title: "Невідмінювані іменники іншомовного походження",
    items: [
      ["кенгуру", "m"],
      ["шимпанзе", "m"],
      ["поні", "m"],
      ["какаду", "m"],
      ["портьє", "m"],
      ["рефері", "m"],
      ["леді", "f"],
      ["міс", "f"],
      ["кольрабі", "f"],
      ["салямі", "f"],
      ["цеце", "f"],
      ["кашне", "n"],
      ["кафе", "n"],
      ["таксі", "n"],
      ["меню", "n"],
      ["бра", "n", "настінний світильник", "свічник"],
      ["есе", "n"],
      ["кіно", "n"],
      ["ательє", "n"],
      ["хобі", "n"],
    ],
  },
];

// uk.wiktionary: "{{імен uk 2*a m una|…" -> "m". The Ukrainian section is the part from its
// "{{=uk=}}" or "={{-uk-}}=" heading to the next language heading.
const fromUkrainianWiktionary = (text: string): string | undefined => {
  const start = text.search(/\{\{=uk=\}\}|=\s*\{\{-uk-\}\}\s*=/);
  if (start < 0) return undefined;
  const rest = text.slice(start + 8);
  const end = rest.search(/\{\{=[a-z-]+=\}\}|^=\s*\{\{-[a-z-]+-\}\}\s*=/m);
  const section = end < 0 ? rest : rest.slice(0, end);
  const head = section.match(/\{\{(?:імен|сущ) uk ([^|}]*)/)?.[1] ?? "";
  return head.split(/\s+/).find((token) => /^(m|f|n|mf)$/.test(token));
};

// en.wiktionary: "{{uk-noun|бі́ль<M.io.genju>" or "{{uk-noun|кашне́|n-in|-}}" -> the gender letter.
const fromEnglishWiktionary = (text: string): string | undefined => {
  const head = languageSection(text, "Ukrainian").match(/\{\{uk-noun\|([^}\n]*)/)?.[1] ?? "";
  return head.match(/<([MFN])[.>]/)?.[1]?.toLowerCase() ?? head.match(/\|([mfn])(?:-|\||$)/)?.[1];
};

const SUM = "https://slovnyk.ua/index.php?swrd=";
const SUM_GENDER: Record<string, Gender> = { ч: "m", ж: "f", с: "n", чоловічий: "m", жіночий: "f", середній: "n" };

// Every gender slovnyk.ua gives the word: after each place its headword stands in capitals
// (stress marks allowed), the first gender mark within the next 45 characters — "ч." / "ж." /
// "с." or "чоловічий рід" — counts. For a word with homonyms ("БІЛЬ¹, бо́лю, ч. Відчуття…",
// "БІЛЬ², і, ж."), only the places whose next 120 characters hold the meaning's stem count.
const MARK = /(?:^|[\s,])(ч|ж|с)\s*\.|(чоловічий|жіночий|середній)\s+рід/;
const fromDictionary = async (word: string, stem?: string): Promise<Set<Gender>> => {
  const page = (await webText(`${SUM}${encodeURIComponent(word)}`))
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
  const headword = new RegExp(`(?<![А-ЯҐЄІЇ\u0301])${[...word.toUpperCase()].join("\u0301?")}\u0301?(?![А-ЯҐЄІЇ])`, "g");
  return new Set(
    [...page.matchAll(headword)]
      .map((match) => page.slice((match.index ?? 0) + match[0].length, (match.index ?? 0) + match[0].length + 120))
      .filter((after) => stem === undefined || after.toLowerCase().includes(stem))
      .map((after) => after.slice(0, 45).match(MARK))
      .map((mark) => SUM_GENDER[mark?.[1] ?? mark?.[2] ?? ""])
      .filter((gender): gender is Gender => gender !== undefined),
  );
};

const run = async () => {
  const problems = new Problems();
  const topics: BuiltTopic[] = await Promise.all(
    GROUPS.map(async (group) => ({
      key: group.key,
      title: group.title,
      range: `${group.items.length} слів`,
      items: await Promise.all(
        group.items.map(async ([word, gender, meaning, stem], index) => {
          const dictionary = await fromDictionary(word, stem);
          problems.check(dictionary.size === 1 && dictionary.has(gender), `${word}: СУМ gives ${[...dictionary].join(" and ") || "no gender"}, not ${gender}`);
          const ukrainian = fromUkrainianWiktionary(await wikitext("uk.wiktionary.org", word));
          const wiktionary = ukrainian ?? fromEnglishWiktionary(await wikitext("en.wiktionary.org", word));
          problems.check(wiktionary === undefined || !(wiktionary in GENDER) || wiktionary === gender, `${word}: ${ukrainian ? "uk" : "en"}.wiktionary gives ${wiktionary}, СУМ and the card ${gender}`);
          return { key: `${group.key}-${index + 1}`, front: word, back: GENDER[gender], ...(meaning ? { extra: meaning } : {}) };
        }),
      ),
    })),
  );
  problems.stopIfAny("nmt-ukrainian-gender");
  writeDeck({
    slug: "nmt-ukrainian-gender",
    subject: "ukrainian",
    kind: "pair",
    title: "Рід іменників: слова, у яких легко помилитися",
    source: { label: "Словник української мови (СУМ) на slovnyk.ua, звірено з Вікісловником", url: "https://slovnyk.ua/" },
    topics,
  });
};

await run();
