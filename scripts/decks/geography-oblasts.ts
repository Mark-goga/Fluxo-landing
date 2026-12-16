// The oblast centres deck: src/data/decks/nmt-geography-oblasts.json. Every oblast of Ukraine
// and the Autonomous Republic of Crimea with its administrative centre, checked in Wikidata
// (capitals.ts): the centre is the region's capital (P36).
// Run: npx tsx scripts/decks/geography-oblasts.ts
import { Problems } from "./checks";
import { checkCapitals, type CapitalCard } from "./capitals";
import { pageUrl } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";

const o = (front: string, capital: string, also?: string): CapitalCard => ({ front, capital, ...(also ? { also } : {}) });

const GROUPS: { key: string; title: string; cards: CapitalCard[] }[] = [
  {
    key: "west-north",
    title: "Захід і північ",
    cards: [
      o("Волинська область", "Луцьк"),
      o("Рівненська область", "Рівне"),
      o("Львівська область", "Львів"),
      o("Закарпатська область", "Ужгород"),
      o("Івано-Франківська область", "Івано-Франківськ"),
      o("Тернопільська область", "Тернопіль"),
      o("Чернівецька область", "Чернівці"),
      o("Хмельницька область", "Хмельницький"),
      o("Житомирська область", "Житомир"),
      o("Київська область", "Київ"),
      o("Чернігівська область", "Чернігів"),
      o("Сумська область", "Суми"),
    ],
  },
  {
    key: "centre-east-south",
    title: "Центр, схід і південь",
    cards: [
      o("Вінницька область", "Вінниця"),
      o("Черкаська область", "Черкаси"),
      o("Кіровоградська область", "Кропивницький"),
      o("Полтавська область", "Полтава"),
      o("Харківська область", "Харків"),
      o("Дніпропетровська область", "Дніпро"),
      o("Донецька область", "Донецьк", "Краматорськ"),
      o("Луганська область", "Луганськ"),
      o("Запорізька область", "Запоріжжя"),
      o("Миколаївська область", "Миколаїв"),
      o("Одеська область", "Одеса"),
      o("Херсонська область", "Херсон"),
      o("Автономна Республіка Крим", "Сімферополь"),
    ],
  },
];

const run = async () => {
  const problems = new Problems();
  await checkCapitals(
    SITE,
    GROUPS.flatMap((group) => group.cards),
    problems,
  );
  problems.stopIfAny("nmt-geography-oblasts");
  const topics: BuiltTopic[] = GROUPS.map((group) => ({
    key: group.key,
    title: group.title,
    range: `${group.cards.length} регіонів`,
    items: group.cards.map((card, index) => ({ key: `${group.key}-${index + 1}`, front: card.front, back: card.capital, ...(card.also ? { extra: `тимчасовий адміністративний центр — ${card.also}` } : {}) })),
  }));
  writeDeck({
    slug: "nmt-geography-oblasts",
    subject: "geography",
    kind: "pair",
    title: "Області України та обласні центри",
    source: { label: "Вікідані: адміністративний центр (P36) для статей Української Вікіпедії про області", url: pageUrl(SITE, "Адміністративний устрій України") },
    topics,
  });
};

await run();
