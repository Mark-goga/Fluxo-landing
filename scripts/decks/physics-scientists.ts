// The physics scientists deck: src/data/decks/nmt-physics-scientists.json. A physicist and the
// law or discovery the NMT links them with; each is checked against the scientist's Ukrainian
// Wikipedia article. Run: npx tsx scripts/decks/physics-scientists.ts
import { buildMentionDeck } from "./mention-deck";

await buildMentionDeck({
  slug: "nmt-physics-scientists",
  subject: "physics",
  kind: "person",
  title: "Вчені-фізики: закони і відкриття",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті про вчених",
  sourceArticle: "Історія фізики",
  topics: [
    {
      key: "mechanics-heat",
      title: "Механіка, гідростатика, теплота",
      range: "8 вчених",
      cards: [
        { front: "Архімед", back: "виштовхувальна сила в рідині, правило важеля", article: "Архімед", stems: ["виштовхувальн", "важел"], in: "article" },
        { front: "Галілео Галілей", back: "інерція, вільне падіння тіл, телескоп", article: "Галілео Галілей", stems: ["інерці", "падінн", "телескоп"], in: "article" },
        { front: "Ісаак Ньютон", back: "закони механіки і закон всесвітнього тяжіння", article: "Ісаак Ньютон", stems: ["всесвітнього тяжіння"], in: "article" },
        { front: "Еванджеліста Торрічеллі", back: "виміряв атмосферний тиск", article: "Еванджеліста Торрічеллі", stems: ["атмосферн", "тиск"], in: "article" },
        { front: "Блез Паскаль", back: "закон передачі тиску в рідинах і газах", article: "Блез Паскаль", stems: ["закон паскаля"], in: "article" },
        { front: "Роберт Гук", back: "закон пружності", article: "Роберт Гук", stems: ["пружн"], in: "article" },
        { front: "Джеймс Джоуль", back: "теплова дія струму (закон Джоуля — Ленца)", article: "Джеймс Прескотт Джоуль", stems: ["ленц"], in: "article" },
        { front: "Саді Карно", back: "цикл теплової машини, ККД", article: "Саді Карно (фізик)", stems: ["цикл", "теплов"], in: "article" },
      ],
    },
    {
      key: "electricity-atoms",
      title: "Електрика, магнетизм, атом",
      range: "12 вчених",
      cards: [
        { front: "Шарль Кулон", back: "закон взаємодії електричних зарядів", article: "Шарль Кулон", stems: ["заряд"], in: "article" },
        { front: "Георг Ом", back: "залежність сили струму від напруги й опору", article: "Георг Симон Ом", stems: ["закон ома"], in: "article" },
        { front: "Ганс Крістіан Ерстед", back: "магнітна дія електричного струму", article: "Ганс Крістіан Ерстед", stems: ["магнітн", "струм"], in: "article" },
        { front: "Андре-Марі Ампер", back: "взаємодія провідників зі струмом", article: "Андре-Марі Ампер", stems: ["струм"], in: "article" },
        { front: "Майкл Фарадей", back: "електромагнітна індукція, закони електролізу", article: "Майкл Фарадей", stems: ["електромагнітн", "індукці", "електроліз"], in: "article" },
        { front: "Емілій Ленц", back: "правило Ленца, разом з Джоулем — закон теплової дії струму", article: "Ленц Емілій Християнович", stems: ["правила ленца", "джоуля"], in: "article" },
        { front: "Джеймс Клерк Максвелл", back: "теорія електромагнітного поля", article: "Джеймс Клерк Максвелл", stems: ["електромагнітн"] },
        { front: "Генріх Герц", back: "довів існування електромагнітних хвиль", article: "Генріх Рудольф Герц", stems: ["електромагнітн", "хвил"] },
        { front: "Іван Пулюй", back: "дослідження Х-променів (рентгенівського випромінювання)", article: "Іван Пулюй", stems: ["х-промен", "рентген"] },
        { front: "Ернест Резерфорд", back: "планетарна (ядерна) модель атома", article: "Ернест Резерфорд", stems: ["модел", "атом"], in: "article" },
        { front: "Нільс Бор", back: "квантові постулати будови атома", article: "Нільс Бор", stems: ["атом", "квант"] },
        { front: "Марія Склодовська-Кюрі", back: "радіоактивність, відкрила полоній і радій", article: "Марія Склодовська-Кюрі", stems: ["радіоактивн", "полоні", "радій"], in: "article" },
      ],
    },
  ],
});
