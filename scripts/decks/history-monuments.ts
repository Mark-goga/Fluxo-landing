// The cultural monuments deck: src/data/decks/nmt-history-monuments.json. A monument of
// Ukrainian culture the NMT history program names, with where it stands (or was made) and when.
// Each card is checked against the monument's Ukrainian Wikipedia article: the article must name
// the city and the century or years the card gives ("xi ст" matches "XI ст." and "XI століття",
// never "XII"; "1572-1578" is the article's "1572–1578" with its dash read as a hyphen).
// Run: npx tsx scripts/decks/history-monuments.ts
import { buildMentionDeck, type MentionCard } from "./mention-deck";

// monument, city, century or year as the card shows it, the article, the stems to find.
type Monument = [front: string, place: string, time: string, article: string, stems: string[]];

const card = ([front, place, time, article, stems]: Monument): MentionCard => ({ front, back: `${place}, ${time}`, article, stems, in: "article" });

const GROUPS: { key: string; title: string; items: Monument[] }[] = [
  {
    key: "rus",
    title: "Київська Русь і Галицько-Волинська держава",
    items: [
      ["Десятинна церква", "Київ", "X ст.", "Десятинна церква", ["київ", "x ст"]],
      ["Софійський собор", "Київ", "XI ст.", "Софійський собор (Київ)", ["київ", "xi ст"]],
      ["Золоті ворота", "Київ", "XI ст.", "Золоті ворота (Київ)", ["київ", "xi ст"]],
      ["Спасо-Преображенський собор", "Чернігів", "XI ст.", "Спасо-Преображенський собор (Чернігів)", ["чернігів", "xi ст"]],
      ["Успенський собор Києво-Печерської лаври", "Київ", "XI ст.", "Успенський собор Києво-Печерської лаври", ["київ", "xi ст"]],
      ["Церква Спаса на Берестові", "Київ", "XII ст.", "Церква Спаса на Берестові", ["київ", "xii ст"]],
      ["Кирилівська церква", "Київ", "XII ст.", "Кирилівська церква", ["київ", "xii ст"]],
      ["П'ятницька церква", "Чернігів", "XII–XIII ст.", "П'ятницька церква (Чернігів)", ["чернігів", "xii", "xiii ст"]],
      ["Луцький замок (замок Любарта)", "Луцьк", "XIV ст.", "Луцький замок", ["луцьк", "любарт", "xiv ст"]],
    ],
  },
  {
    key: "early-modern",
    title: "XVI–XVIII століття",
    items: [
      ["Пересопницьке Євангеліє", "Пересопниця", "1556–1561", "Пересопницьке Євангеліє", ["пересопниц", "1556", "1561"]],
      ["Острозька Біблія", "Острог", "1581", "Острозька Біблія", ["острог", "1581"]],
      ["Успенська (Волоська) церква", "Львів", "1591–1629", "Успенська церква (Львів)", ["львів", "1591-1629", "павла римлянина"]],
      ["Вежа Корнякта", "Львів", "1572–1578", "Вежа Корнякта", ["львів", "1572-1578"]],
      ["Каплиця Боїмів", "Львів", "XVII ст.", "Каплиця Боїмів", ["львів", "xvii ст"]],
      ["Покровський собор", "Харків", "XVII ст.", "Покровський собор (Харків)", ["харків", "xvii ст"]],
      ["Андріївська церква", "Київ", "XVIII ст.", "Андріївська церква", ["київ", "xviii ст", "растрелл"]],
      ["Собор святого Юра", "Львів", "XVIII ст.", "Собор Святого Юра", ["львів", "xviii ст"]],
    ],
  },
  {
    key: "modern",
    title: "XIX–XX століття",
    items: [
      ["Резиденція буковинських митрополитів", "Чернівці", "1864–1882", "Резиденція Буковинських митрополитів", ["чернівц", "1864-1882"]],
      ["Володимирський собор", "Київ", "1862–1882", "Володимирський собор (Київ)", ["київ", "1862", "1882"]],
      ["Одеський оперний театр", "Одеса", "1884–1887", "Одеський національний академічний театр опери та балету", ["одес", "1884", "1887"]],
      ["Львівський оперний театр", "Львів", "1897–1900", "Львівський національний академічний театр опери та балету імені Соломії Крушельницької", ["львів", "1897", "1900"]],
      ["Держпром", "Харків", "1925–1928", "Держпром", ["харків", "1925", "1928"]],
    ],
  },
];

const monuments = (count: number) => {
  const lastTwo = count % 100;
  const last = count % 10;
  const few = last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14);
  return `${count} ${few ? "пам'ятки" : last === 1 && lastTwo !== 11 ? "пам'ятка" : "пам'яток"}`;
};

await buildMentionDeck({
  slug: "nmt-history-monuments",
  subject: "history",
  kind: "pair",
  title: "Пам'ятки культури: де і коли",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті пам'яток (місто і час)",
  sourceArticle: "Архітектура України",
  topics: GROUPS.map((group) => ({ key: group.key, title: group.title, range: monuments(group.items.length), cards: group.items.map(card) })),
});
