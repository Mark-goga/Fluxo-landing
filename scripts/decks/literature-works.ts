// The Ukrainian literature deck: src/data/decks/nmt-literature-works.json — every work of the NMT
// literature program and its author. The list is the program's own: the table "Зміст
// літературного матеріалу" of the ZNO program (МОН order № 696 of 26.06.2018), which the
// characteristics of NMT-2026 name as the test's content; it is transcribed below from the scan
// УЦОЯО publishes (PROGRAM). Every authored card is then checked against the author's article on
// the Ukrainian Wikipedia: the article must name the work (see Check for the exceptions). Run: npx tsx scripts/decks/literature-works.ts
import { pluralUk } from "../../src/lib/tools/deck-practice";
import { wikitext } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const PROGRAM = "https://testportal.gov.ua/wp-content/uploads/2016/12/Programa_2020_ukr.mova.pdf";
const SITE = "uk.wikipedia.org";
const WS = "uk.wikisource.org";

// work, author (or what the work is, for folk works), and how the pair is checked: by default the
// author's article must name the work; where it does not, the work's own page must name the
// author; "program" marks the one pair no public wiki page names, which rests on the program alone.
type Check = { site: string; title: string } | "program";
type Work = [work: string, author: string, check?: Check];

const SECTIONS: { key: string; title: string; works: Work[] }[] = [
  {
    key: "folk-old",
    title: "Усна народна творчість і давня література",
    works: [
      ["«Віють вітри, віють буйні»", "Маруся Чурай"],
      ["«Засвіт встали козаченьки»", "Маруся Чурай"],
      ["«Ой Морозе, Морозенку»", "історична пісня"],
      ["«Чи не той то хміль»", "історична пісня"],
      ["«Дума про Марусю Богуславку»", "народна дума"],
      ["«Ой летіла стріла»", "балада"],
      ["«Повість минулих літ»", "літопис"],
      ["«Слово про похід Ігорів»", "давня пам'ятка, автор невідомий"],
      ["«De libertate»", "Григорій Сковорода", { site: WS, title: "De libertate" }],
      ["«Всякому місту — звичай і права…»", "Григорій Сковорода", { site: WS, title: "Всякому місту — звичай і права" }],
      ["«Бджола та Шершень»", "Григорій Сковорода", { site: SITE, title: "Бджола і шершень (байка)" }],
    ],
  },
  {
    key: "xix",
    title: "Література кінця XVIII — початку XX ст.",
    works: [
      ["«Енеїда»", "Іван Котляревський"],
      ["«Наталка Полтавка»", "Іван Котляревський"],
      ["«Катерина»", "Тарас Шевченко"],
      ["«Кавказ»", "Тарас Шевченко"],
      ["«Сон („У всякого своя доля…“)»", "Тарас Шевченко"],
      ["«І мертвим, і живим, і ненарожденним…»", "Тарас Шевченко"],
      ["«Заповіт»", "Тарас Шевченко"],
      ["«Чорна рада»", "Пантелеймон Куліш"],
      ["«Кайдашева сім'я»", "Іван Нечуй-Левицький"],
      ["«Хіба ревуть воли, як ясла повні?»", "Панас Мирний"],
      ["«Мартин Боруля»", "Іван Карпенко-Карий"],
      ["«Захар Беркут»", "Іван Франко"],
      ["«Чого являєшся мені у сні?..»", "Іван Франко", { site: SITE, title: "Чого являєшся мені" }],
      ["«Мойсей»", "Іван Франко"],
    ],
  },
  {
    key: "xx-1",
    title: "Література XX ст., частина 1",
    works: [
      ["«Тіні забутих предків»", "Михайло Коцюбинський"],
      ["«Intermezzo»", "Михайло Коцюбинський"],
      ["«Камінний хрест»", "Василь Стефаник"],
      ["«Valse melancolique»", "Ольга Кобилянська"],
      ["«Contra spem spero!»", "Леся Українка"],
      ["«Лісова пісня»", "Леся Українка"],
      ["«Блакитна Панна»", "Микола Вороний"],
      ["«Чари ночі»", "Олександр Олесь"],
      ["«О слово рідне! Орле скутий!..»", "Олександр Олесь"],
      ["«Пам'яті тридцяти»", "Павло Тичина", { site: SITE, title: "Пам'яті тридцяти" }],
      ["«Ви знаєте, як липа шелестить…»", "Павло Тичина"],
      ["«О панно Інно…»", "Павло Тичина"],
      ["«У теплі дні збирання винограду…»", "Максим Рильський", "program"],
      ["«Я (Романтика)»", "Микола Хвильовий"],
      ["«Любіть Україну!»", "Володимир Сосюра"],
      ["«Місто»", "Валер'ян Підмогильний"],
      ["«Майстер корабля»", "Юрій Яновський"],
      ["«Моя автобіографія»", "Остап Вишня"],
    ],
  },
  {
    key: "xx-2",
    title: "Література XX ст., частина 2",
    works: [
      ["«Сом»", "Остап Вишня"],
      ["«Мина Мазайло»", "Микола Куліш"],
      ["«Різдво»", "Богдан-Ігор Антонич"],
      ["«Зачарована Десна»", "Олександр Довженко"],
      ["«Пісня про рушник»", "Андрій Малишко"],
      ["«Ти знаєш, що ти — людина?»", "Василь Симоненко"],
      ["«Задивляюсь у твої зіниці…»", "Василь Симоненко"],
      ["«Лебеді материнства»", "Василь Симоненко"],
      ["«Наша мова»", "Василь Голобородько"],
      ["«Модри Камень»", "Олесь Гончар"],
      ["«Три зозулі з поклоном»", "Григір Тютюнник"],
      ["«Господи, гніву пречистого…»", "Василь Стус"],
      ["«Балада про соняшник»", "Іван Драч"],
      ["«Два кольори»", "Дмитро Павличко"],
      ["«Страшні слова, коли вони мовчать…»", "Ліна Костенко", { site: SITE, title: "Страшні слова, коли вони мовчать" }],
      ["«Маруся Чурай»", "Ліна Костенко"],
    ],
  },
  {
    key: "emigrants",
    title: "Твори письменників-емігрантів",
    works: [
      ["«Тигролови»", "Іван Багряний"],
      ["«Уривок з поеми»", "Євген Маланюк", { site: SITE, title: "Уривок з поеми" }],
    ],
  },
];

// Letters only: quotes, dashes, stress marks and spacing differ between the scan and the wikis.
const letters = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀́]/g, "")
    .normalize("NFC")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/[’ʼ']/g, "'")
    .replace(/[^a-zа-яіїєґ']+/g, " ")
    .trim();
// The first three words name a work well enough ("хіба ревуть воли").
const core = (work: string) => letters(work).split(" ").slice(0, 3).join(" ");

const run = async () => {
  const problems: string[] = [];
  const authored = /^[А-ЯІЇЄҐ][а-яіїєґ'’-]+ [А-ЯІЇЄҐ]/;
  for (const section of SECTIONS) {
    for (const [work, author, check] of section.works) {
      if (check === "program" || !authored.test(author)) continue;
      if (check) {
        const surname = letters(author).split(" ").at(-1)?.slice(0, 5) ?? author;
        const text = letters(await wikitext(check.site, check.title));
        if (!text.includes(surname)) problems.push(`${work}: ${check.site} «${check.title}» does not name ${author}`);
        continue;
      }
      const text = letters(await wikitext(SITE, author));
      if (!text) problems.push(`${author}: no article`);
      else if (!text.includes(core(work))) problems.push(`${author}: the article does not name ${work} ("${core(work)}")`);
    }
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  const topics: BuiltTopic[] = SECTIONS.map((section) => ({
    key: section.key,
    title: section.title,
    range: `${section.works.length} ${pluralUk(section.works.length, { one: "твір", few: "твори", many: "творів" })}`,
    items: section.works.map(([work, author], index) => ({ key: `${section.key}-${index + 1}`, front: work, back: author })),
  }));
  writeDeck({
    slug: "nmt-literature-works",
    subject: "literature",
    kind: "pair",
    title: "Твори і автори програми НМТ з української літератури",
    source: { label: "Програма ЗНО з української мови і літератури (наказ МОН № 696 від 26.06.2018), сайт УЦОЯО", url: PROGRAM },
    topics,
  });
};

await run();
