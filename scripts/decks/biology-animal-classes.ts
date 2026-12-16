// The animal classes deck: src/data/decks/nmt-biology-animal-classes.json. An animal and the
// class it belongs to, the question NMT asks about animals that look like another class (a whale,
// a bat, a woodlouse). The animals are our list; each is checked in Wikidata: the item behind the
// animal's Ukrainian Wikipedia article must descend (parent taxon, P171) from the class, and
// from no other class of the list unless that one contains the class itself (birds sit inside
// the reptiles in a cladistic tree).
// Run: npx tsx scripts/decks/biology-animal-classes.ts
import { names, Problems } from "./checks";
import { itemOf, pageUrl, plain, sparql } from "./wiki";
import { writeDeck, type BuiltTopic } from "./write-deck";

const SITE = "uk.wikipedia.org";

// The class's Wikidata item, the name the card shows, and a stem its Ukrainian label must hold.
const CLASSES = {
  mammals: { item: "Q7377", name: "Ссавці", label: "ссавц" },
  birds: { item: "Q5113", name: "Птахи", label: "птах" },
  reptiles: { item: "Q10811", name: "Плазуни", label: "плазун" },
  amphibians: { item: "Q10908", name: "Земноводні", label: "земноводн" },
  bony: { item: "Q27207", name: "Кісткові риби", label: "кістков" },
  cartilaginous: { item: "Q25371", name: "Хрящові риби", label: "хрящов" },
  insects: { item: "Q1390", name: "Комахи", label: "комах" },
  arachnids: { item: "Q1358", name: "Павукоподібні", label: "павукоподібн" },
  crustaceans: { item: "Q25364", name: "Ракоподібні", label: "ракоподібн" },
} as const;
type ClassId = keyof typeof CLASSES;

// card front, the article, and the class.
type Animal = [front: string, article: string, kind: ClassId];

const GROUPS: { key: string; title: string; items: Animal[] }[] = [
  {
    key: "vertebrates",
    title: "Хордові: схожі на інший клас",
    items: [
      ["Синій кит", "Синій кит", "mammals"],
      ["Дельфін афаліна", "Афаліна", "mammals"],
      ["Кажан вечірниця руда", "Вечірниця руда", "mammals"],
      ["Качкодзьоб", "Качкодзьоб", "mammals"],
      ["Єхидна", "Єхидна австралійська", "mammals"],
      ["Пінгвін імператорський", "Пінгвін імператорський", "birds"],
      ["Страус африканський", "Страус африканський", "birds"],
      ["Ківі", "Ківі (птах)", "birds"],
      ["Крокодил нільський", "Крокодил нільський", "reptiles"],
      ["Черепаха болотяна", "Черепаха болотяна", "reptiles"],
      ["Веретільниця ламка", "Веретільниця ламка", "reptiles"],
      ["Тритон звичайний", "Тритон звичайний", "amphibians"],
      ["Саламандра плямиста", "Саламандра плямиста", "amphibians"],
      ["Протей", "Протей європейський", "amphibians"],
      ["Морський коник", "Морський коник", "bony"],
      ["Акула біла", "Біла акула", "cartilaginous"],
      ["Скат електричний", "Електричні скати", "cartilaginous"],
    ],
  },
  {
    key: "arthropods",
    title: "Членистоногі",
    items: [
      ["Павук-хрестовик", "Хрестовик звичайний", "arachnids"],
      ["Сінокосець", "Сінокосці", "arachnids"],
      ["Скорпіон", "Скорпіони", "arachnids"],
      ["Мокриця", "Мокриці", "crustaceans"],
      ["Рак річковий", "Рак широкопалий", "crustaceans"],
      ["Краб камчатський", "Камчатський краб", "crustaceans"],
      ["Бджола медоносна", "Бджола медоносна", "insects"],
      ["Мураха", "Мурахи", "insects"],
      ["Бабка", "Бабки", "insects"],
      ["Попелиця", "Попелиці", "insects"],
      ["Тарган рудий (прусак)", "Прусак рудий", "insects"],
    ],
  },
];

const CLASS_IDS = Object.keys(CLASSES) as ClassId[];
const VALUES = CLASS_IDS.map((id) => `wd:${CLASSES[id].item}`).join(" ");

// Which of the list's classes an item descends from (itself included).
const ancestorsOf = async (item: string): Promise<Set<ClassId>> => {
  const rows = await sparql(`SELECT ?class WHERE { VALUES ?class { ${VALUES} } wd:${item} wdt:P171* ?class }`);
  const found = new Set(rows.map((row) => row.class?.split("/").at(-1) ?? ""));
  return new Set(CLASS_IDS.filter((id) => found.has(CLASSES[id].item)));
};

const run = async () => {
  const problems = new Problems();
  const labels = await sparql(`SELECT ?class ?label WHERE { VALUES ?class { ${VALUES} } ?class rdfs:label ?label FILTER(lang(?label) = "uk") }`);
  CLASS_IDS.forEach((id) => {
    const label = labels.find((row) => row.class?.endsWith(`/${CLASSES[id].item}`))?.label ?? "";
    problems.check(names(plain(label), CLASSES[id].label), `${id}: ${CLASSES[id].item} is "${label}", not ${CLASSES[id].name}`);
  });
  const within = new Map(await Promise.all(CLASS_IDS.map(async (id) => [id, await ancestorsOf(CLASSES[id].item)] as const)));

  const topics: BuiltTopic[] = await Promise.all(
    GROUPS.map(async (group) => {
      const items = await Promise.all(
        group.items.map(async ([front, article, kind], index) => {
          const item = await itemOf(SITE, article);
          if (problems.check(item !== "", `${front}: no Wikidata item for "${article}"`)) {
            const found = await ancestorsOf(item);
            const stray = [...found].filter((id) => id !== kind && !within.get(kind)?.has(id));
            problems.check(found.has(kind) && stray.length === 0, `${front} (${item}): descends from ${[...found].join(", ") || "none"}, expected ${kind}`);
          }
          return { key: `${group.key}-${index + 1}`, front, back: CLASSES[kind].name };
        }),
      );
      return { key: group.key, title: group.title, range: `${items.length} тварин`, items };
    }),
  );
  problems.stopIfAny("nmt-biology-animal-classes");
  writeDeck({
    slug: "nmt-biology-animal-classes",
    subject: "biology",
    kind: "pair",
    title: "Тварини: до якого класу належать",
    source: { label: "Вікідані: таксономія тварин (батьківський таксон) і статті Української Вікіпедії", url: pageUrl(SITE, "Класифікація тварин") },
    topics,
  });
};

await run();
