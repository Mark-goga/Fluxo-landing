// The biology scientists deck: src/data/decks/nmt-biology-scientists.json. A scientist and what
// the NMT links them with; every discovery is checked against the scientist's Ukrainian Wikipedia
// article. Run: npx tsx scripts/decks/biology-scientists.ts
import { buildMentionDeck } from "./mention-deck";

await buildMentionDeck({
  slug: "nmt-biology-scientists",
  subject: "biology",
  kind: "person",
  title: "Вчені-біологи та їхні відкриття",
  site: "uk.wikipedia.org",
  sourceLabel: "Українська Вікіпедія: статті про вчених",
  sourceArticle: "Історія біології",
  topics: [
    {
      key: "cell-heredity",
      title: "Клітина, спадковість, систематика",
      range: "10 вчених",
      cards: [
        { front: "Роберт Гук", back: "побачив і назвав клітини (1665)", article: "Роберт Гук", stems: ["клітин", "1665"], in: "article" },
        { front: "Антоні ван Левенгук", back: "удосконалив мікроскоп, першим описав бактерії і найпростіших", article: "Антоні ван Левенгук", stems: ["мікроскоп", "бактері", "найпростіш"], in: "article" },
        { front: "Теодор Шванн", back: "клітинна теорія (разом зі Шлейденом)", article: "Теодор Шванн", stems: ["клітинн", "теорі", "шлейден"], in: "article" },
        { front: "Рудольф Вірхов", back: "«кожна клітина — з клітини»", article: "Рудольф Вірхов", stems: ["клітин"], in: "article" },
        { front: "Карл Лінней", back: "біноміальна номенклатура, класифікація живої природи", article: "Карл Лінней", stems: ["біноміальн", "номенклатур", "класифікац"], in: "article" },
        { front: "Грегор Мендель", back: "закони спадковості", article: "Грегор Мендель", stems: ["спадков"] },
        { front: "Томас Гант Морган", back: "хромосомна теорія спадковості", article: "Томас Гант Морган", stems: ["хромосом", "спадков"] },
        { front: "Джеймс Вотсон", back: "модель подвійної спіралі ДНК (з Френсісом Кріком)", article: "Джеймс Ватсон", stems: ["днк", "спірал", "крік"], in: "article" },
        { front: "Микола Вавилов", back: "центри походження культурних рослин, закон гомологічних рядів", article: "Микола Іванович Вавилов", stems: ["гомологічн", "культурн"], in: "article" },
        { front: "Володимир Вернадський", back: "вчення про біосферу і ноосферу", article: "Володимир Вернадський", stems: ["біосфер", "ноосфер"] },
      ],
    },
    {
      key: "evolution-medicine",
      title: "Еволюція, мікробіологія, фізіологія",
      range: "10 вчених",
      cards: [
        { front: "Жан-Батист Ламарк", back: "перша цілісна теорія еволюції", article: "Жан-Батист Ламарк", stems: ["еволюці"] },
        { front: "Чарлз Дарвін", back: "теорія еволюції шляхом природного добору", article: "Чарлз Дарвін", stems: ["природн", "добор"] },
        { front: "Луї Пастер", back: "пастеризація, вакцина проти сказу", article: "Луї Пастер", stems: ["пастеризац", "сказ"], in: "article" },
        { front: "Едвард Дженнер", back: "перша вакцина — щеплення проти віспи", article: "Едвард Дженнер", stems: ["вісп", "вакцин"] },
        { front: "Роберт Кох", back: "відкрив збудника туберкульозу", article: "Роберт Кох", stems: ["туберкульоз"] },
        { front: "Олександр Флемінг", back: "відкрив пеніцилін", article: "Александер Флемінг", stems: ["пеніцилін"] },
        { front: "Ілля Мечников", back: "фагоцитоз, клітинна теорія імунітету", article: "Ілля Ілліч Мечников", stems: ["фагоцит", "імунітет"], in: "article" },
        { front: "Дмитро Івановський", back: "відкрив віруси", article: "Дмитро Івановський", stems: ["вірус"] },
        { front: "Іван Павлов", back: "умовні рефлекси, вища нервова діяльність", article: "Іван Петрович Павлов", stems: ["рефлекс"], in: "article" },
        { front: "Вільям Гарвей", back: "описав кровообіг", article: "Вільям Гарвей", stems: ["кровообіг"], in: "article" },
      ],
    },
  ],
});
