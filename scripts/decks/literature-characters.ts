// The literature characters deck: src/data/decks/nmt-literature-characters.json. A character
// and the program work they come from. Each work must be in the program deck
// (nmt-literature-works.json, built from the УЦОЯО program), which also gives the author; each
// character must be named in the work's Ukrainian Wikipedia article.
// Run: npx tsx scripts/decks/literature-characters.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Problems } from "./checks";
import { buildMentionDeck, type MentionCard } from "./mention-deck";
import { ROOT } from "./wiki";

// character, the work as the program deck writes it, the work's article, the stems to find.
type Character = [character: string, work: string, article: string, stems: string[]];

const GROUPS: { key: string; title: string; items: Character[] }[] = [
  {
    key: "classics",
    title: "Література XIX — початку XX ст.",
    items: [
      ["Еней", "«Енеїда»", "Енеїда (Котляревський)", ["еней"]],
      ["Возний Тетерваковський", "«Наталка Полтавка»", "Наталка Полтавка", ["возний", "тетерваковськ"]],
      ["Яким Сомко", "«Чорна рада»", "Чорна рада (роман)", ["сомко"]],
      ["Кирило Тур", "«Чорна рада»", "Чорна рада (роман)", ["кирило тур"]],
      ["Мотря і Мелашка", "«Кайдашева сім'я»", "Кайдашева сім'я", ["мотр", "мелашк"]],
      ["Чіпка Варениченко", "«Хіба ревуть воли, як ясла повні?»", "Хіба ревуть воли, як ясла повні?", ["чіпк", "вареничен"]],
      ["Грицько Чупруненко", "«Хіба ревуть воли, як ясла повні?»", "Хіба ревуть воли, як ясла повні?", ["чупрунен"]],
      ["Тугар Вовк", "«Захар Беркут»", "Захар Беркут (повість)", ["тугар вовк"]],
      ["Мирослава", "«Захар Беркут»", "Захар Беркут (повість)", ["мирослава"]],
      ["Іван Палійчук і Марічка", "«Тіні забутих предків»", "Тіні забутих предків (повість)", ["палійчук", "марічк"]],
      ["Іван Дідух", "«Камінний хрест»", "Камінний хрест (новела)", ["дідух"]],
      ["Мавка і Лукаш", "«Лісова пісня»", "Лісова пісня", ["мавк", "лукаш"]],
      ["Килина", "«Лісова пісня»", "Лісова пісня", ["килин"]],
      ["Ганна, Марта і Софія", "«Valse melancolique»", "Valse mélancolique (новела)", ["ганна", "марта", "софія"]],
    ],
  },
  {
    key: "twentieth",
    title: "Література XX ст.",
    items: [
      ["Доктор Тагабат", "«Я (Романтика)»", "Я (Романтика)", ["тагабат"]],
      ["Степан Радченко", "«Місто»", "Місто (роман Підмогильного)", ["радченк"]],
      ["Мокій і тьотя Мотя", "«Мина Мазайло»", "Мина Мазайло", ["мокій", "тьотя мотя"]],
      ["Григорій Многогрішний", "«Тигролови»", "Тигролови", ["многогрішн"]],
      ["Гриць Бобренко", "«Маруся Чурай»", "Маруся Чурай (роман)", ["бобренк"]],
      ["Марфа Яркова", "«Три зозулі з поклоном»", "Три зозулі з поклоном (новела)", ["марф"]],
    ],
  },
];

type ProgramDeck = { topics: { items: { front: string; back: string }[] }[] };
const program: ProgramDeck = JSON.parse(readFileSync(join(ROOT, "src", "data", "decks", "nmt-literature-works.json"), "utf8"));
const authorOf = new Map(program.topics.flatMap((topic) => topic.items.map((item) => [item.front, item.back] as const)));

const problems = new Problems();
GROUPS.flatMap((group) => group.items).forEach(([character, work]) => problems.check(authorOf.has(work), `${character}: ${work} is not in the program deck`));
problems.stopIfAny("nmt-literature-characters");

const card = ([character, work, article, stems]: Character): MentionCard => ({ front: character, back: work, extra: authorOf.get(work) ?? "", article, stems, in: "article" });

await buildMentionDeck({
  slug: "nmt-literature-characters",
  subject: "literature",
  kind: "pair",
  title: "Персонажі творів: з якого вони твору",
  site: "uk.wikipedia.org",
  sourceLabel: "Програма НМТ з літератури (твори) і статті творів в Українській Вікіпедії (персонажі)",
  sourceArticle: "Українська література",
  topics: GROUPS.map((group) => ({ key: group.key, title: group.title, range: `${group.items.length} персонажів`, cards: group.items.map(card) })),
});
