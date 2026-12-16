// The cell deck: src/data/decks/nmt-biology-cell.json. An organelle or cell part and what it
// does; every function is checked against the opening of the part's Ukrainian Wikipedia article.
// Run: npx tsx scripts/decks/biology-cell.ts
import { buildMentionDeck } from "./mention-deck";

await buildMentionDeck({
  slug: "nmt-biology-cell",
  subject: "biology",
  kind: "pair",
  title: "Будова клітини: органели та їхні функції",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті органел (функція — зі вступу статті)",
  sourceArticle: "Органела",
  topics: [
    {
      key: "membrane",
      title: "Мембранні органели",
      range: "10 органел",
      cards: [
        { front: "Ядро", back: "зберігає спадкову інформацію (ДНК)", article: "Клітинне ядро", stems: ["генетичн", "днк"] },
        { front: "Мітохондрія", back: "синтез АТФ, «енергетична станція» клітини", article: "Мітохондрія", stems: ["атф", "електростанц"] },
        { front: "Хлоропласт", back: "фотосинтез", article: "Хлоропласт", stems: ["фотосинтез"] },
        { front: "Лейкопласт", back: "запасає поживні речовини, зокрема крохмаль", article: "Лейкопласт", stems: ["крохмал"] },
        { front: "Хромопласт", back: "надає забарвлення пелюсткам і плодам", article: "Хромопласт", stems: ["забарвлен"] },
        { front: "Лізосома", back: "внутрішньоклітинне розщеплення речовин і старих органел", article: "Лізосома", stems: ["внутрішньоклітинн", "розщеплен", "органел"] },
        { front: "Комплекс Гольджі", back: "дозрівання білків і виведення речовин з клітини (секреція)", article: "Апарат Гольджі", stems: ["дозрівають", "секрец", "виведен"], in: "article" },
        { front: "Ендоплазматична сітка", back: "синтез і транспорт білків та ліпідів", article: "Ендоплазматичний ретикулум", stems: ["трансляц", "синтез", "транспорт", "ліпід"], in: "article" },
        { front: "Пероксисома", back: "розщеплює пероксид водню", article: "Пероксисома", stems: ["пероксид"] },
        { front: "Вакуоля", back: "запас клітинного соку, тургор", article: "Вакуоля", stems: ["клітинн", "сок", "тургор"], in: "article" },
      ],
    },
    {
      key: "non-membrane",
      title: "Немембранні структури та оболонки",
      range: "10 структур",
      cards: [
        { front: "Цитоплазма", back: "внутрішнє середовище клітини", article: "Цитоплазма", stems: ["внутрішн", "середовищ"] },
        { front: "Хромосома", back: "носій генів", article: "Хромосома", stems: ["ген"] },
        { front: "Рибосома", back: "синтез білка", article: "Рибосома", stems: ["синтез", "білк"] },
        { front: "Клітинний центр", back: "утворює веретено поділу", article: "Центросома", stems: ["веретен", "поділ"] },
        { front: "Ядерце", back: "утворює субодиниці рибосом", article: "Ядерце", stems: ["рибосом"] },
        { front: "Цитоскелет", back: "каркас клітини", article: "Цитоскелет", stems: ["каркас"] },
        { front: "Джгутик", back: "рух клітини", article: "Джгутик", stems: ["рух"] },
        { front: "Війки", back: "рух клітини і рідини навколо неї", article: "Війки", stems: ["рух"] },
        { front: "Плазматична мембрана", back: "відмежовує клітину, вибірково пропускає речовини", article: "Плазматична мембрана", stems: ["вибірков"], in: "article" },
        { front: "Клітинна стінка", back: "опора і захист клітини рослин, грибів і бактерій", article: "Клітинна стінка", stems: ["рослин", "гриб", "бактері"] },
      ],
    },
  ],
});
