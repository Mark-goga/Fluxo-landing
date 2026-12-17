// The tiles that lead to a subject's decks and tests, drawn by SubjectTiles.astro on the NMT hub
// and on every subject page, so a deck looks and links the same wherever it is shown.
import { decks, type NmtDeckId } from "@site/data/decks";
import { deckItems } from "@site/data/decks/deck-schema";
import { officialYears } from "@site/data/nmt-official";
import { SUBJECT_NAMES, type NmtSubject } from "@site/data/nmt-official/subjects";
import { pluralUk } from "@site/lib/tools/deck-practice";
import { officialPath } from "./nmt-subjects-uk";
import { toolPaths } from "./shared-uk";

// What a tile shows above its title: a number, a word, initials, or a word with its stress.
export type TileSample = { mark: string } | { word: string } | { faces: string[] } | { stressed: [string, string, string] };

export type Tile =
  | { type: "link"; href: string; kind: string; title: string; meta: string; sample?: TileSample }
  | { type: "generator"; href: string; kind: string; title: string; meta: string; go: string }
  | { type: "soon"; kind: string; title: string; meta: string };

type DeckTile = { subject: NmtSubject; href: string; title: string; sample: TileSample; meta: (cards: number, topics: number) => string };

const verbsWord = (count: number) => `${count} ${pluralUk(count, { one: "дієслово", few: "дієслова", many: "дієслів" })}`;
const cardsWord = (count: number) => `${count} ${pluralUk(count, { one: "картка", few: "картки", many: "карток" })}`;

export const deckTiles: Record<NmtDeckId, DeckTile> = {
  dates: { subject: "history", href: toolPaths.dates, title: "Дати", sample: { mark: "1648" }, meta: (cards, topics) => `${cardsWord(cards)} · ${topics} періодів` },
  persons: {
    subject: "history",
    href: toolPaths.persons,
    title: "Персоналії",
    sample: { faces: ["БХ", "ІМ", "МГ", "ЯМ"] },
    meta: (cards) => `${cards} ${pluralUk(cards, { one: "постать", few: "постаті", many: "постатей" })} · хто є хто`,
  },
  stress: {
    subject: "ukrainian",
    href: toolPaths.stress,
    title: "Наголоси",
    sample: { stressed: ["кропив", "а", ""] },
    meta: (cards) => `${cards} ${pluralUk(cards, { one: "слово", few: "слова", many: "слів" })} з переліку · тренажер`,
  },
  formulas: {
    subject: "math",
    href: toolPaths.formulas,
    title: "Формули",
    sample: { word: "a² + b² = c²" },
    meta: (cards) => `${cards} ${pluralUk(cards, { one: "формула", few: "формули", many: "формул" })} · що є в довідці НМТ`,
  },
  englishVerbs: { subject: "english", href: toolPaths.englishVerbs, title: "Неправильні дієслова", sample: { word: "go — went — gone" }, meta: (cards) => `${verbsWord(cards)} · три форми і переклад` },
  germanVerbs: { subject: "german", href: toolPaths.germanVerbs, title: "Сильні дієслова", sample: { word: "gehen — ging" }, meta: (cards) => `${verbsWord(cards)} · Präteritum і Perfekt` },
  frenchVerbs: { subject: "french", href: toolPaths.frenchVerbs, title: "Participe passé", sample: { word: "faire — fait" }, meta: (cards) => `${verbsWord(cards)} · неправильні дієприкметники` },
  physicsUnits: { subject: "physics", href: toolPaths.physicsUnits, title: "Одиниці SI", sample: { word: "Н = кг·м/с²" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "одиниця", few: "одиниці", many: "одиниць" })} · величини і одиниці` },
  chemistryNames: { subject: "chemistry", href: toolPaths.chemistryNames, title: "Тривіальні назви", sample: { word: "CaO — негашене вапно" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "речовина", few: "речовини", many: "речовин" })} · назва і формула` },
  geographyNomenclature: { subject: "geography", href: toolPaths.geographyNomenclature, title: "Номенклатура", sample: { word: "Кіліманджаро — Африка" }, meta: (cards, topics) => `${cards} ${pluralUk(cards, { one: "об'єкт", few: "об'єкти", many: "об'єктів" })} · ${topics} тем` },
  literatureWorks: { subject: "literature", href: toolPaths.literatureWorks, title: "Твори і автори", sample: { word: "«Енеїда» — Котляревський" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "твір", few: "твори", many: "творів" })} програми · хто автор` },
  spanishVerbs: { subject: "spanish", href: toolPaths.spanishVerbs, title: "Participio", sample: { word: "hacer — hecho" }, meta: (cards) => `${verbsWord(cards)} · неправильні дієприкметники` },
  chemistryElements: { subject: "chemistry", href: toolPaths.chemistryElements, title: "Хімічні елементи", sample: { word: "Fe — Ферум" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "елемент", few: "елементи", many: "елементів" })} · символ і назва` },
  biologyCell: { subject: "biology", href: toolPaths.biologyCell, title: "Органели клітини", sample: { word: "Рибосома — синтез білка" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "органела", few: "органели", many: "органел" })} · будова і функції` },
  biologyVitamins: { subject: "biology", href: toolPaths.biologyVitamins, title: "Вітаміни і гормони", sample: { word: "Вітамін C — цинга" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "картка", few: "картки", many: "карток" })} · нестача і залози` },
  biologyScientists: { subject: "biology", href: toolPaths.biologyScientists, title: "Вчені-біологи", sample: { faces: ["ЧД", "ГМ", "ЛП", "ВВ"] }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "вчений", few: "вчені", many: "вчених" })} · хто що відкрив` },
  biologyAnimals: { subject: "biology", href: toolPaths.biologyAnimals, title: "Класи тварин", sample: { word: "Кит — ссавці" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "тварина", few: "тварини", many: "тварин" })} · хто є хто` },
  geographyCapitals: { subject: "geography", href: toolPaths.geographyCapitals, title: "Столиці країн", sample: { word: "Канада — Оттава" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "країна", few: "країни", many: "країн" })} · Європа і світ` },
  geographyOblasts: { subject: "geography", href: toolPaths.geographyOblasts, title: "Області України", sample: { word: "Волинська — Луцьк" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "регіон", few: "регіони", many: "регіонів" })} · обласні центри` },
  physicsConstants: { subject: "physics", href: toolPaths.physicsConstants, title: "Фізичні сталі", sample: { word: "e = 1,6·10⁻¹⁹ Кл" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "стала", few: "сталі", many: "сталих" })} · значення і одиниці` },
  physicsInstruments: { subject: "physics", href: toolPaths.physicsInstruments, title: "Вимірювальні прилади", sample: { word: "Манометр — тиск" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "прилад", few: "прилади", many: "приладів" })} · що вимірюють` },
  physicsScientists: { subject: "physics", href: toolPaths.physicsScientists, title: "Вчені-фізики", sample: { faces: ["ІН", "МФ", "ГО", "ІП"] }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "вчений", few: "вчені", many: "вчених" })} · закони і відкриття` },
  mathTrigonometry: { subject: "math", href: toolPaths.mathTrigonometry, title: "Тригонометрія", sample: { word: "sin 30° = 1/2" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "значення", few: "значення", many: "значень" })} · sin, cos, tg, ctg` },
  englishForms: { subject: "english", href: toolPaths.englishForms, title: "Множина і ступені порівняння", sample: { word: "mouse — mice" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "слово", few: "слова", many: "слів" })} · неправильні форми` },
  germanArticles: { subject: "german", href: toolPaths.germanArticles, title: "Артиклі", sample: { word: "das Mädchen" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "іменник", few: "іменники", many: "іменників" })} · der, die, das` },
  frenchGender: { subject: "french", href: toolPaths.frenchGender, title: "Рід іменників", sample: { word: "le problème" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "іменник", few: "іменники", many: "іменників" })} · le чи la` },
  spanishGender: { subject: "spanish", href: toolPaths.spanishGender, title: "Рід іменників", sample: { word: "el problema" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "іменник", few: "іменники", many: "іменників" })} · el чи la` },
  ukrainianGender: { subject: "ukrainian", href: toolPaths.ukrainianGender, title: "Рід іменників", sample: { word: "біль — чоловічий" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "слово", few: "слова", many: "слів" })} · слова-пастки` },
  literatureCharacters: { subject: "literature", href: toolPaths.literatureCharacters, title: "Персонажі творів", sample: { word: "Мавка — «Лісова пісня»" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "персонаж", few: "персонажі", many: "персонажів" })} · з якого твору` },
  historyMonuments: { subject: "history", href: toolPaths.historyMonuments, title: "Пам'ятки культури", sample: { word: "Софійський собор" }, meta: (cards) => `${cards} ${pluralUk(cards, { one: "пам'ятка", few: "пам'ятки", many: "пам'яток" })} · де і коли` },
};

const deckTilesOf = (subject: NmtSubject): Tile[] =>
  (Object.keys(deckTiles) as NmtDeckId[])
    .filter((id) => deckTiles[id].subject === subject)
    .map((id) => {
      const tile = deckTiles[id];
      return { type: "link", href: tile.href, kind: "Колода", title: tile.title, sample: tile.sample, meta: tile.meta(deckItems(decks[id]).length, decks[id].topics.length) };
    });

// Topic tests built from real NMT tasks: history only so far.
const extraTiles: Partial<Record<NmtSubject, Tile[]>> = {
  history: [
    {
      type: "link",
      href: toolPaths.tests,
      kind: "Тести",
      title: "Тести за темами",
      sample: { mark: "30" },
      meta: `пробний тест з реальних завдань · ${decks.dates.topics.length} тем`,
    },
  ],
};

// Decks that are planned but not built: shown greyed out so the subject page says what comes next.
const soonTiles: Partial<Record<NmtSubject, Tile[]>> = {
  history: [
    { type: "soon", kind: "Скоро", title: "Терміни і поняття", meta: "гетьманщина, автономія, універсал…" },
  ],
  ukrainian: [{ type: "soon", kind: "Скоро", title: "Правопис", meta: "префікси, суфікси, складні слова" }],
  biology: [{ type: "soon", kind: "Скоро", title: "Терміни і поняття", meta: "клітина, спадковість, еволюція" }],
};

const yearTile = (subject: NmtSubject, year: number): Tile => ({
  type: "link",
  href: officialPath(subject, year),
  kind: "Офіційні завдання",
  title: `НМТ-${year}`,
  sample: { mark: String(year) },
  meta: "завдання з відповідями УЦОЯО",
});

const yearsTile = (subject: NmtSubject): Tile[] => {
  const years = officialYears(subject);
  const latest = years[0];
  if (latest === undefined) return [];
  return [
    {
      type: "link",
      href: officialPath(subject, latest),
      kind: "Офіційні завдання",
      title: "НМТ минулих років",
      sample: { mark: String(latest) },
      meta: `${years.at(-1)}–${latest} · з відповідями`,
    },
  ];
};

// A subject page lists every year; the NMT hub shows one tile for all of them.
export const subjectTilesUk = (subject: NmtSubject, place: "subject" | "hub"): Tile[] => [
  ...deckTilesOf(subject),
  ...(extraTiles[subject] ?? []),
  ...(place === "subject" ? officialYears(subject).map((year) => yearTile(subject, year)) : yearsTile(subject)),
  ...(place === "subject"
    ? [
        {
          type: "generator",
          href: toolPaths.generator,
          kind: "Свій конспект",
          title: `Тест з твого конспекту ${SUBJECT_NAMES[subject].of}`,
          meta: "Встав конспект теми — отримаєш тест і картки за 20 секунд",
          go: "Генератор тестів →",
        } satisfies Tile,
      ]
    : []),
  ...(soonTiles[subject] ?? []),
];
