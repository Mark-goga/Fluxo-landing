// The vitamins and hormones deck: src/data/decks/nmt-biology-vitamins-hormones.json. A vitamin
// and the disease its lack causes, a hormone and the gland that makes it. Each card is checked
// against the vitamin's or hormone's Ukrainian Wikipedia article.
// Run: npx tsx scripts/decks/biology-vitamins-hormones.ts
import { buildMentionDeck } from "./mention-deck";

await buildMentionDeck({
  slug: "nmt-biology-vitamins-hormones",
  subject: "biology",
  kind: "pair",
  title: "Вітаміни і гормони",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті вітамінів і гормонів",
  sourceArticle: "Вітаміни",
  topics: [
    {
      key: "vitamins",
      title: "Вітаміни: що буває, коли їх бракує",
      range: "8 вітамінів",
      cards: [
        { front: "Вітамін A", back: "куряча сліпота", extra: "ретинол", article: "Гемералопія", stems: ["куряча сліпота", "вітамін а", "ретинол"] },
        { front: "Вітамін B₁", back: "бері-бері", article: "Тіамін", stems: ["бері-бері"], in: "article" },
        { front: "Вітамін B₃ (PP)", back: "пелагра", article: "Ніацин", stems: ["пелагр"], in: "article" },
        { front: "Вітамін B₁₂", back: "злоякісна (перніціозна) анемія", article: "Вітамін B12", stems: ["анемі"], in: "article" },
        { front: "Вітамін C", back: "цинга", article: "Вітамін C", stems: ["цинг"], in: "article" },
        { front: "Вітамін D", back: "рахіт", article: "Вітамін D", stems: ["рахіт"], in: "article" },
        { front: "Вітамін K", back: "порушення зсідання крові, кровотечі", article: "Вітамін K", stems: ["кровотеч"], in: "article" },
        { front: "Вітамін B₉ (фолієва кислота)", back: "анемія, вади розвитку плода", article: "Фолієва кислота", stems: ["анемі"], in: "article" },
      ],
    },
    {
      key: "hormones",
      title: "Гормони: яка залоза виробляє",
      range: "12 гормонів",
      cards: [
        { front: "Інсулін", back: "підшлункова залоза", extra: "знижує рівень глюкози; нестача — цукровий діабет", article: "Інсулін", stems: ["підшлунков", "глюкоз", "діабет"], in: "article" },
        { front: "Глюкагон", back: "підшлункова залоза", extra: "підвищує рівень глюкози", article: "Глюкагон", stems: ["підшлунков", "глюкоз"] },
        { front: "Тироксин", back: "щитоподібна залоза", extra: "нестача в дитинстві — кретинізм", article: "Тироксин", stems: ["щитоподібн", "кретинізм"], in: "article" },
        { front: "Соматотропін (гормон росту)", back: "гіпофіз", extra: "нестача — карликовість, надлишок — гігантизм", article: "Соматотропін", stems: ["гіпофіз", "карлик", "гігантизм"], in: "article" },
        { front: "Вазопресин (антидіуретичний гормон)", back: "гіпоталамус, виділяє гіпофіз", extra: "нестача — нецукровий діабет", article: "Вазопресин", stems: ["гіпоталамус", "гіпофіз", "нецукров"], in: "article" },
        { front: "Окситоцин", back: "гіпоталамус, виділяє гіпофіз", extra: "скорочення матки, виділення молока", article: "Окситоцин", stems: ["гіпоталамус", "гіпофіз", "матк", "молок"], in: "article" },
        { front: "Адреналін", back: "мозкова речовина надниркових залоз", extra: "гормон стресу", article: "Адреналін", stems: ["надниркових", "стрес"], in: "article" },
        { front: "Кортизол", back: "кора надниркових залоз", article: "Кортизол", stems: ["кор", "наднирник"] },
        { front: "Альдостерон", back: "кора надниркових залоз", extra: "регулює обмін натрію і калію", article: "Альдостерон", stems: ["кірков", "наднирков", "натрі", "калі"], in: "article" },
        { front: "Мелатонін", back: "епіфіз (шишкоподібна залоза)", extra: "регулює добові ритми, сон", article: "Мелатонін", stems: ["епіфіз", "сон"], in: "article" },
        { front: "Тестостерон", back: "яєчка (сім'яники)", extra: "чоловічий статевий гормон", article: "Тестостерон", stems: ["яєчк", "чоловіч"], in: "article" },
        { front: "Паратгормон", back: "паращитоподібні залози", extra: "регулює обмін кальцію", article: "Паратгормон", stems: ["паращитоподібн", "кальці"], in: "article" },
      ],
    },
  ],
});
