// The instruments deck: src/data/decks/nmt-physics-instruments.json. A measuring instrument and
// the quantity it measures, checked against the opening of the instrument's Ukrainian Wikipedia
// article. Run: npx tsx scripts/decks/physics-instruments.ts
import { buildMentionDeck } from "./mention-deck";

await buildMentionDeck({
  slug: "nmt-physics-instruments",
  subject: "physics",
  kind: "pair",
  title: "Вимірювальні прилади: що вимірюють",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті вимірювальних приладів (вступ статті)",
  sourceArticle: "Вимірювальний прилад",
  topics: [
    {
      key: "mechanics-heat",
      title: "Механіка і теплота",
      range: "12 приладів",
      cards: [
        { front: "Терези", back: "маса", article: "Терези", stems: ["мас"] },
        { front: "Мензурка", back: "об'єм рідини", article: "Мензурка", stems: ["об'єм", "рідин"] },
        { front: "Динамометр", back: "сила", article: "Динамометр", stems: ["сил"] },
        { front: "Манометр", back: "тиск рідин і газів", article: "Манометр", stems: ["тиск"] },
        { front: "Барометр", back: "атмосферний тиск", article: "Барометр", stems: ["атмосферн", "тиск"] },
        { front: "Ареометр", back: "густина рідини", article: "Ареометр", stems: ["густин", "рідин"] },
        { front: "Спідометр", back: "швидкість руху", article: "Спідометр", stems: ["швидк"] },
        { front: "Акселерометр", back: "прискорення", article: "Акселерометр", stems: ["прискоренн"] },
        { front: "Тахометр", back: "частота обертання", article: "Тахометр", stems: ["обертан"] },
        { front: "Термометр", back: "температура", article: "Термометр", stems: ["температур"] },
        { front: "Гігрометр", back: "вологість повітря", article: "Гігрометр", stems: ["вологіст"] },
        { front: "Калориметр", back: "кількість теплоти", article: "Калориметр", stems: ["кількост", "тепл"] },
      ],
    },
    {
      key: "electricity-radiation",
      title: "Електрика і випромінювання",
      range: "10 приладів",
      cards: [
        { front: "Амперметр", back: "сила струму", article: "Амперметр", stems: ["сил", "струм"] },
        { front: "Вольтметр", back: "напруга", article: "Вольтметр", stems: ["напруг"] },
        { front: "Омметр", back: "електричний опір", article: "Омметр", stems: ["опор"] },
        { front: "Ватметр", back: "потужність", article: "Ватметр", stems: ["потужн"] },
        { front: "Гальванометр", back: "дуже малі струми", article: "Гальванометр", stems: ["мал", "струм"] },
        { front: "Електроскоп", back: "наявність електричного заряду", article: "Електроскоп", stems: ["заряд"] },
        { front: "Люксметр", back: "освітленість", article: "Люксметр", stems: ["освітлен"] },
        { front: "Секундомір", back: "проміжки часу", article: "Секундомір", stems: ["час"] },
        { front: "Дозиметр", back: "доза іонізуючого випромінювання", article: "Дозиметр", stems: ["доз", "випромінюванн"] },
        { front: "Лічильник Гейгера", back: "кількість іонізуючих частинок", article: "Лічильник Гейгера", stems: ["частин"] },
      ],
    },
  ],
});
