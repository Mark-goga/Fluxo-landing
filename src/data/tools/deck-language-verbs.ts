// The verb decks of the four foreign languages of the NMT. One page template (DeckPage), so the
// copy differs only where the languages differ: which forms a card holds and how they are learnt.
import type { DeckContent } from "./types";

const ANY_FAQ = [
  { question: "Чи можна вчити без реєстрації?", answer: "Так. Картки, тест і таблиця працюють у браузері без входу і без обмежень." },
  {
    question: "Звідки взято форми?",
    answer: "Кожну форму і кожен переклад скрипт звіряє з Wiktionary перед публікацією: картка потрапляє в колоду, тільки якщо збігається зі сторінкою слова. Посилання на джерело — під таблицею.",
  },
];

export const englishVerbsDeck: DeckContent = {
  slug: "englishVerbs",
  deck: "englishVerbs",
  subject: "english",
  metaTitle: "Неправильні дієслова англійської мови: таблиця, картки і тест",
  metaDescription:
    "Неправильні дієслова англійської мови з перекладом: таблиця трьох форм, флеш-картки і тест на 20 дієслів. Для НМТ і школи, безкоштовно і без реєстрації.",
  breadcrumb: "Неправильні дієслова",
  eyebrow: "НМТ-2027 · Англійська мова",
  titleHtml: "Неправильні дієслова англійської: <em>таблиця, картки і тест</em>",
  lead: "Понад сто неправильних дієслів з перекладом, згруповані за тим, як змінюються форми. Вчи флеш-картками, перевіряй тестом, а таблицю друкуй.",
  primaryCta: "Пройти тест на 20 дієслів",
  secondaryCta: "Тест зі свого конспекту",
  cardKind: "word",
  ask: { card: "Друга і третя форми?", which: "{x}: які друга і третя форми?", what: "{x}: яке це дієслово?" },
  itemsWord: { one: "дієслово", few: "дієслова", many: "дієслів" },
  test: {
    title: "Тест на неправильні дієслова",
    text: "Щоразу новий набір із 20 питань: до дієслова треба знайти його форми, а до форм — дієслово. Неправильні варіанти — з тієї самої групи.",
    quizTitle: "Тест · неправильні дієслова",
  },
  table: {
    title: "Таблиця неправильних дієслів англійської мови",
    text: "Перша форма, Past Simple і Past Participle з перекладом. Де британська й американська норми розходяться, подано обидві форми через скісну риску.",
    columns: ["Дієслово", "Past Simple — Past Participle", "Переклад"],
    keyStyle: "word",
  },
  save: {
    eyebrow: "Свій конспект — теж колода",
    title: "Слова, які не запам'ятовуються, <em>повертатимуться частіше</em>",
    text: "Встав список слів з уроку чи підручника, і за пів хвилини отримаєш тест і картки. Збережи їх у Fluxo: він нагадає повторити, коли почнеш забувати.",
    cta: "Створити тест зі своїх слів",
  },
  tips: {
    title: "Як вивчити неправильні дієслова",
    text: "Чотири прийоми, які працюють і без Fluxo.",
    items: [
      { title: "Вчи групами, а не за абеткою", text: "cut — cut — cut, put — put — put: коли видно, що форми однакові, десять дієслів вчаться як одне. Таблиця нижче розкладена саме так." },
      { title: "Говори три форми вголос", text: "begin — began — begun звучить як ритм. Сказане вголос запам'ятовується краще, ніж прочитане очима." },
      { title: "Шукай у текстах", text: "На НМТ дієслова трапляються в текстах з пропусками. Помітив форму в тексті минулих років — згадай дві інші." },
      { title: "Повертайся через кілька днів", text: "Тест одразу після читання перевіряє короткочасну пам'ять. Той самий тест за три-шість днів показує, що залишиться до іспиту." },
    ],
  },
  faqTitle: "Часті питання про неправильні дієслова",
  faq: [
    { question: "Скільки неправильних дієслів треба знати до НМТ?", answer: "Окремого списку УЦОЯО не дає. У колоді — понад сто найуживаніших дієслів: саме вони трапляються в текстах і завданнях на використання мови." },
    { question: "Чому в деяких дієслів дві форми?", answer: "Британська й американська норми іноді розходяться: learnt і learned, dreamt і dreamed. Обидві правильні, тому в таблиці подано обидві." },
    ...ANY_FAQ,
  ],
  related: ["english", "generator", "hub"],
};

export const germanVerbsDeck: DeckContent = {
  slug: "germanVerbs",
  deck: "germanVerbs",
  subject: "german",
  metaTitle: "Сильні й неправильні дієслова німецької мови: таблиця і тест",
  metaDescription:
    "Сильні й неправильні дієслова німецької мови з перекладом: Präteritum і Perfekt з допоміжним дієсловом, флеш-картки і тест. Безкоштовно, без реєстрації.",
  breadcrumb: "Сильні дієслова",
  eyebrow: "НМТ-2027 · Німецька мова",
  titleHtml: "Сильні дієслова німецької: <em>таблиця, картки і тест</em>",
  lead: "Сильні й неправильні дієслова з перекладом, згруповані за чергуванням голосних. Präteritum і Perfekt одразу з haben або sein.",
  primaryCta: "Пройти тест на 20 дієслів",
  secondaryCta: "Тест зі свого конспекту",
  cardKind: "word",
  ask: { card: "Präteritum і Perfekt?", which: "{x}: які Präteritum і Perfekt?", what: "{x}: яке це дієслово?" },
  itemsWord: { one: "дієслово", few: "дієслова", many: "дієслів" },
  test: {
    title: "Тест на сильні дієслова",
    text: "Щоразу новий набір із 20 питань: до інфінітива треба знайти форми, а до форм — інфінітив. Неправильні варіанти — з тієї самої групи.",
    quizTitle: "Тест · сильні дієслова",
  },
  table: {
    title: "Таблиця сильних і неправильних дієслів",
    text: "Infinitiv, Präteritum (ich) і Perfekt з допоміжним дієсловом haben або sein. Групи — за чергуванням голосної в корені.",
    columns: ["Infinitiv", "Präteritum — Perfekt", "Переклад"],
    keyStyle: "word",
  },
  save: englishVerbsDeck.save,
  tips: {
    title: "Як вивчити сильні дієслова",
    text: "Чотири прийоми, які працюють і без Fluxo.",
    items: [
      { title: "Вчи за чергуванням", text: "bleiben — blieb — geblieben, schreiben — schrieb — geschrieben: у групі ei — ie — ie досить запам'ятати зразок." },
      { title: "Perfekt — разом з допоміжним", text: "ist gegangen, hat gegessen: вчи форму одразу з haben чи sein. Дієслова руху і зміни стану зазвичай беруть sein." },
      { title: "Говори вголос", text: "Три форми, сказані вголос, звучать як ритм і запам'ятовуються краще, ніж прочитані очима." },
      { title: "Повертайся через кілька днів", text: "Тест за три-шість днів після читання показує, що справді залишиться до іспиту." },
    ],
  },
  faqTitle: "Часті питання про сильні дієслова",
  faq: [
    { question: "Чим сильні дієслова відрізняються від слабких?", answer: "Слабкі утворюють форми за правилом (machen — machte — gemacht), а сильні змінюють голосну кореня (finden — fand — gefunden). Їх треба вчити напам'ять." },
    { question: "Коли в Perfekt sein, а коли haben?", answer: "Sein беруть дієслова руху й зміни стану (gehen, fahren, werden) і sein та bleiben. Решта — haben. У таблиці допоміжне дієслово подано при кожній формі." },
    ...ANY_FAQ,
  ],
  related: ["german", "generator", "hub"],
};

const participleDeck = (input: {
  key: "frenchVerbs" | "spanishVerbs";
  subject: "french" | "spanish";
  language: string;
  of: string;
  name: string;
  example: string;
}): DeckContent => ({
  slug: input.key,
  deck: input.key,
  subject: input.subject,
  metaTitle: `Неправильні дієприкметники ${input.of}: таблиця і тест`,
  metaDescription: `${input.name} неправильних дієслів ${input.of} з перекладом: таблиця, флеш-картки і тест на 20 дієслів. Для НМТ і школи, безкоштовно і без реєстрації.`,
  breadcrumb: input.name,
  eyebrow: `НМТ-2027 · ${input.language}`,
  titleHtml: `${input.name} ${input.of}: <em>таблиця, картки і тест</em>`,
  lead: `Дієслова, чий ${input.name.toLowerCase()} не утворюється за правилом, з перекладом. Без нього не скласти минулий час, тож вчи картками і перевіряй тестом.`,
  primaryCta: "Пройти тест",
  secondaryCta: "Тест зі свого конспекту",
  cardKind: "word",
  ask: { card: `${input.name}?`, which: `{x}: який ${input.name.toLowerCase()}?`, what: "{x}: від якого це дієслова?" },
  itemsWord: { one: "дієслово", few: "дієслова", many: "дієслів" },
  test: {
    title: `Тест на ${input.name.toLowerCase()}`,
    text: "Щоразу новий набір: до інфінітива треба знайти дієприкметник, а до дієприкметника — інфінітив.",
    quizTitle: `Тест · ${input.name.toLowerCase()}`,
  },
  table: {
    title: `Таблиця: ${input.name.toLowerCase()} неправильних дієслів`,
    text: `Інфінітив, дієприкметник минулого часу і переклад. Приклад: ${input.example}.`,
    columns: ["Інфінітив", input.name, "Переклад"],
    keyStyle: "word",
  },
  save: englishVerbsDeck.save,
  tips: {
    title: `Як вивчити ${input.name.toLowerCase()}`,
    text: "Три прийоми, які працюють і без Fluxo.",
    items: [
      { title: "Вчи групами за закінченням", text: "Дієприкметники з однаковим закінченням вчаться разом: таблиця нижче розкладена саме так." },
      { title: "Одразу в реченні", text: `Скажи вголос коротке речення в минулому часі: ${input.example}. Форма в реченні запам'ятовується краще за окреме слово.` },
      { title: "Повертайся через кілька днів", text: "Тест за три-шість днів після читання показує, що справді залишиться до іспиту." },
    ],
  },
  faqTitle: `Часті питання про ${input.name.toLowerCase()}`,
  faq: [
    { question: "Навіщо вчити дієприкметники до НМТ?", answer: "Минулий час у текстах НМТ трапляється постійно, а неправильний дієприкметник легко не впізнати. Їх небагато, і їх варто знати напам'ять." },
    ...ANY_FAQ,
  ],
  related: [input.subject, "generator", "hub"],
});

export const frenchVerbsDeck = participleDeck({
  key: "frenchVerbs",
  subject: "french",
  language: "Французька мова",
  of: "французьких дієслів",
  name: "Participe passé",
  example: "j'ai fait, elle est venue",
});

export const spanishVerbsDeck = participleDeck({
  key: "spanishVerbs",
  subject: "spanish",
  language: "Іспанська мова",
  of: "іспанських дієслів",
  name: "Participio",
  example: "he hecho, has dicho",
});
