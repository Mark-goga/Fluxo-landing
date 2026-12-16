// The capitals deck: src/data/decks/nmt-geography-capitals.json. The countries are our list:
// every sovereign state of Europe except the city-states, and the large countries of the other
// continents the NMT political map asks about. Every capital is checked in Wikidata (capitals.ts).
// Run: npx tsx scripts/decks/geography-capitals.ts
import { Problems } from "./checks";
import { checkCapitals, type CapitalCard } from "./capitals";
import { pageUrl } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";

const c = (front: string, capital: string, article?: string): CapitalCard => ({ front, capital, ...(article ? { article } : {}) });
// The Netherlands has a capital and a separate seat of government: both are named.
const seat = (front: string, capital: string, government: string): CapitalCard => ({ front, capital, also: government });

const GROUPS: { key: string; title: string; cards: CapitalCard[] }[] = [
  {
    key: "europe-west-north",
    title: "Європа: захід і північ",
    cards: [
      c("Велика Британія", "Лондон"),
      c("Ірландія", "Дублін"),
      c("Франція", "Париж"),
      c("Бельгія", "Брюссель"),
      seat("Нідерланди", "Амстердам", "Гаага"),
      c("Люксембург", "Люксембург"),
      c("Німеччина", "Берлін"),
      c("Швейцарія", "Берн"),
      c("Австрія", "Відень"),
      c("Ліхтенштейн", "Вадуц"),
      c("Данія", "Копенгаген"),
      c("Норвегія", "Осло"),
      c("Швеція", "Стокгольм"),
      c("Фінляндія", "Гельсінкі"),
      c("Ісландія", "Рейк'явік"),
      c("Естонія", "Таллінн"),
      c("Латвія", "Рига"),
      c("Литва", "Вільнюс"),
    ],
  },
  {
    key: "europe-south-east",
    title: "Європа: південь, центр і схід",
    cards: [
      c("Португалія", "Лісабон"),
      c("Іспанія", "Мадрид"),
      c("Андорра", "Андорра-ла-Велья"),
      c("Італія", "Рим"),
      c("Мальта", "Валлетта"),
      c("Греція", "Афіни"),
      c("Албанія", "Тирана"),
      c("Північна Македонія", "Скоп'є"),
      c("Чорногорія", "Подгориця"),
      c("Сербія", "Белград"),
      c("Боснія і Герцеговина", "Сараєво"),
      c("Хорватія", "Загреб"),
      c("Словенія", "Любляна"),
      c("Угорщина", "Будапешт"),
      c("Словаччина", "Братислава"),
      c("Чехія", "Прага"),
      c("Польща", "Варшава"),
      c("Румунія", "Бухарест"),
      c("Болгарія", "Софія"),
      c("Молдова", "Кишинів"),
    ],
  },
  {
    key: "asia",
    title: "Азія",
    cards: [
      c("Китай", "Пекін", "Китайська Народна Республіка"),
      c("Японія", "Токіо"),
      c("Південна Корея", "Сеул"),
      c("Індія", "Нью-Делі"),
      c("Пакистан", "Ісламабад"),
      c("Казахстан", "Астана"),
      c("Туреччина", "Анкара"),
      c("Грузія", "Тбілісі"),
      c("Азербайджан", "Баку"),
      c("Вірменія", "Єреван"),
      c("Іран", "Тегеран"),
      c("Саудівська Аравія", "Ер-Ріяд"),
      c("В'єтнам", "Ханой"),
      c("Таїланд", "Бангкок"),
      c("М'янма", "Найп'їдо"),
    ],
  },
  {
    key: "americas-africa-oceania",
    title: "Америка, Африка, Австралія і Океанія",
    cards: [
      c("США", "Вашингтон", "Сполучені Штати Америки"),
      c("Канада", "Оттава"),
      c("Мексика", "Мехіко"),
      c("Венесуела", "Каракас"),
      c("Аргентина", "Буенос-Айрес"),
      c("Чилі", "Сантьяго"),
      c("Перу", "Ліма"),
      c("Колумбія", "Богота"),
      c("Єгипет", "Каїр"),
      c("Нігерія", "Абуджа"),
      c("Кенія", "Найробі"),
      c("Ефіопія", "Аддис-Абеба"),
      c("Марокко", "Рабат"),
      c("Австралія", "Канберра"),
      c("Нова Зеландія", "Веллінгтон"),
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
  problems.stopIfAny("nmt-geography-capitals");
  const topics: BuiltTopic[] = GROUPS.map((group) => ({
    key: group.key,
    title: group.title,
    range: `${group.cards.length} країн`,
    items: group.cards.map((card, index) => ({ key: `${group.key}-${index + 1}`, front: card.front, back: card.capital, ...(card.also ? { extra: `уряд і парламент — ${card.also}` } : {}) })),
  }));
  writeDeck({
    slug: "nmt-geography-capitals",
    subject: "geography",
    kind: "pair",
    title: "Країни світу та їхні столиці",
    source: { label: "Вікідані: столиця держави (P36) для статей Української Вікіпедії", url: pageUrl(SITE, "Список столиць держав світу") },
    topics,
  });
};

await run();
