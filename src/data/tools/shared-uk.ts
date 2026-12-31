// Copy shared by the Ukrainian tool and NMT deck pages.
import { localeConfig } from "@site/config/locales";
import { webAppLinks } from "@site/config/stores";
import { NMT_SUBJECTS, SUBJECT_NAMES, type NmtSubject } from "@site/data/nmt-official/subjects";
import { subjectContentUk, subjectPath } from "./nmt-subjects-uk";

// The web app's front door for NMT pages that do not save a result of their own.
export const appHrefUk = `${webAppLinks.signUp}?utm_source=fluxo.today&utm_medium=tool&utm_campaign=nmt`;

// NMT pages nest by subject: /uk/nmt/<subject>/<topic>/. A subject page exists only once the
// subject has at least two decks; until then its decks still live under the subject path.
export const toolPaths = {
  hub: "/uk/nmt/",
  history: "/uk/nmt/istoriia-ukrainy/",
  dates: "/uk/nmt/istoriia-ukrainy/daty/",
  persons: "/uk/nmt/istoriia-ukrainy/personalii/",
  tests: "/uk/nmt/istoriia-ukrainy/testy/",
  stress: "/uk/nmt/ukrainska-mova/naholosy/",
  formulas: "/uk/nmt/matematyka/formuly/",
  generator: localeConfig.uk.generator,
  ukrainian: subjectPath("ukrainian"),
  math: subjectPath("math"),
  english: subjectPath("english"),
  literature: subjectPath("literature"),
  biology: subjectPath("biology"),
  geography: subjectPath("geography"),
  physics: subjectPath("physics"),
  chemistry: subjectPath("chemistry"),
  german: subjectPath("german"),
  french: subjectPath("french"),
  spanish: subjectPath("spanish"),
  englishVerbs: `${subjectPath("english")}nepravylni-diieslova/`,
  germanVerbs: `${subjectPath("german")}sylni-diieslova/`,
  frenchVerbs: `${subjectPath("french")}participe-passe/`,
  spanishVerbs: `${subjectPath("spanish")}participio/`,
  physicsUnits: `${subjectPath("physics")}odynytsi-si/`,
  chemistryNames: `${subjectPath("chemistry")}tryvialni-nazvy/`,
  literatureWorks: `${subjectPath("literature")}tvory-i-avtory/`,
  geographyNomenclature: `${subjectPath("geography")}nomenklatura/`,
  chemistryElements: `${subjectPath("chemistry")}khimichni-elementy/`,
  biologyCell: `${subjectPath("biology")}budova-klityny/`,
  biologyVitamins: `${subjectPath("biology")}vitaminy-i-hormony/`,
  biologyScientists: `${subjectPath("biology")}vcheni-biolohy/`,
  biologyAnimals: `${subjectPath("biology")}klasy-tvaryn/`,
  geographyCapitals: `${subjectPath("geography")}stolytsi-krain/`,
  geographyOblasts: `${subjectPath("geography")}oblasti-ukrainy/`,
  physicsConstants: `${subjectPath("physics")}fizychni-stali/`,
  physicsInstruments: `${subjectPath("physics")}vymiriuvalni-prylady/`,
  physicsScientists: `${subjectPath("physics")}vcheni-fizyky/`,
  mathTrigonometry: `${subjectPath("math")}tryhonometriia/`,
  englishForms: `${subjectPath("english")}mnozhyna-i-stupeni-porivniannia/`,
  germanArticles: `${subjectPath("german")}artykli/`,
  frenchGender: `${subjectPath("french")}rid-imennykiv/`,
  spanishGender: `${subjectPath("spanish")}rid-imennykiv/`,
  ukrainianGender: `${subjectPath("ukrainian")}rid-imennykiv/`,
  literatureCharacters: `${subjectPath("literature")}personazhi/`,
  historyMonuments: `/uk/nmt/istoriia-ukrainy/pamiatky-kultury/`,
} as const;

// Every NMT subject's hub and УЦОЯО page about its test, for deck pages and links.
export const subjectsUk = Object.fromEntries(
  NMT_SUBJECTS.map((subject) => [subject, { label: SUBJECT_NAMES[subject].name, href: subjectPath(subject), source: subjectContentUk[subject].program }]),
) as Record<NmtSubject, { label: string; href: string; source: string }>;

export const nmtOverviewSource = "https://testportal.gov.ua/osnovne-pro-nmt-2026/";

export const UPDATED_UK = "4 грудня 2026";
export const UPDATED_ISO = "2026-12-04";

export const SOURCE_LABEL_UK = "програма і характеристика тесту на сайті УЦОЯО";

// The buttons of "Весь список" and the last line of its printed sheet.
export const deckListCopyUk = { print: "Роздрукувати", pdf: "Завантажити PDF", printedFrom: "Картки і тест за цим списком:" };

// The whole table of the trigonometry page (TrigTable).
export const trigTableCopyUk = { title: "Таблиця значень sin, cos, tg і ctg від 0° до 360°", degrees: "Градуси", radians: "Радіани", none: "Риска означає, що значення не існує.", printedFrom: "Картки і тест за цією таблицею:" };

export const curveUk = {
  labels: ["сьогодні", "+2 дні", "+6 днів", "+2 тижні", "+місяць"] as [string, string, string, string, string],
  withLabel: "з повтореннями у Fluxo",
  withoutLabel: "прочитав один раз",
  ariaLabel:
    "Графік пам'яті: після одного прочитання за два тижні лишається майже нуль, з повтореннями у Fluxo пам'ять щоразу повертається до 100% і падає дедалі повільніше.",
};


export const examUk = {
  label: "До НМТ-2027",
  daysWord: "днів",
  note: "Орієнтовно: у 2026 основна сесія почалася 20 травня",
  months: ["Гру", "Січ", "Лют", "Бер", "Кві", "Тра"],
  examDate: "2027-05-20",
};

export const flashcardLabelsUk = {
  flip: "Перевернути картку",
  forgot: "Не пам'ятаю",
  remember: "Пам'ятаю",
  of: "з",
  done: "Усі картки цього кола запам'ятав. Ще коло – і вони протримаються довше.",
  restart: "Ще коло",
};

// The cards and the test in the app's own look (`app` in FlashcardStage and QuizPlayer).
export const appCardLabelsUk = {
  ...flashcardLabelsUk,
  forgot: "Повторити",
  remember: "Знаю",
  done: "Ти знаєш усі картки цього кола. Пройди ще раз, і вони запам'ятаються надовше.",
};

export const quizLabelsUk = {
  question: "Питання",
  of: "з",
  next: "Наступне питання",
  check: "Перевірити",
  finish: "Результат",
  right: "Правильно.",
  wrong: "Не зовсім.",
  score: "Правильно",
  multiple: "Тут кілька правильних відповідей",
  result: "{ok} з {all} правильно",
  again: "Новий набір",
  mistakesAgain: "Повторити помилки",
  mistakesTitle: "Варто повторити",
  perfect: "Без жодної помилки. Повтори за кілька днів – тоді й видно, що залишилось надовго.",
  zoomClose: "Закрити зображення",
};

export const appQuizLabelsUk = {
  ...quizLabelsUk,
  right: "Правильно",
  wrong: "Не зовсім",
  statQuestions: "Питань",
  statAccuracy: "Точність",
  statTime: "Час",
};

// The NMT-format test page adds hints for its matching, order and three-of-seven tasks.
export const nmtQuizLabelsUk = {
  ...quizLabelsUk,
  multiple: "Обери три відповіді із семи.",
  order: "Натискай події по черзі: першою – найдавнішу.",
  match: "Для кожного рядка 1–4 обери одну літеру. Одна літера зайва.",
  result: "{ok} з {all} завдань правильно",
  again: "Новий набір",
  perfect: "Жодної помилки. Візьми іншу тему або пройди пробний тест на 30 завдань.",
};

export const officialCopyUk = {
  rightAnswer: "Правильна відповідь:",
  share: "Так відповіли {value} учасників НМТ.",
  commonMistake: "Найчастіша помилка – {letter} ({value}).",
  fullScore: "Повністю правильно – {value} учасників НМТ.",
  noStats: "",
  context: "Текст до завдань {range}",
  groups: "У кожній колонці обери одну цифру.",
};

export type RelatedLink = { kind: string; title: string; text: string; href: string; go: string };

// A subject page as a related link.
const subjectLink = (subject: Exclude<NmtSubject, "history">): RelatedLink => ({
  kind: "Предмет",
  title: `Підготовка до НМТ ${SUBJECT_NAMES[subject].of}`,
  text: "Як виглядає тест, план по місяцях і офіційні тести минулих років з відповідями.",
  href: subjectPath(subject),
  go: "До предмета",
});

const deckLink = (key: keyof typeof toolPaths, subject: NmtSubject, title: string, text: string): RelatedLink => ({
  kind: `Колода · ${SUBJECT_NAMES[subject].name}`,
  title,
  text,
  href: toolPaths[key],
  go: "Вчити",
});

export const relatedUk: Record<keyof typeof toolPaths, RelatedLink> = {
  ukrainian: subjectLink("ukrainian"),
  math: subjectLink("math"),
  english: subjectLink("english"),
  literature: subjectLink("literature"),
  biology: subjectLink("biology"),
  geography: subjectLink("geography"),
  physics: subjectLink("physics"),
  chemistry: subjectLink("chemistry"),
  german: subjectLink("german"),
  french: subjectLink("french"),
  spanish: subjectLink("spanish"),
  englishVerbs: deckLink("englishVerbs", "english", "Неправильні дієслова англійської мови", "Таблиця трьох форм з перекладом, картки і тест."),
  germanVerbs: deckLink("germanVerbs", "german", "Сильні дієслова німецької мови", "Präteritum і Perfekt з перекладом, картки і тест."),
  frenchVerbs: deckLink("frenchVerbs", "french", "Participe passé неправильних дієслів", "Дієприкметники французьких дієслів, картки і тест."),
  spanishVerbs: deckLink("spanishVerbs", "spanish", "Participio неправильних дієслів", "Дієприкметники іспанських дієслів, картки і тест."),
  physicsUnits: deckLink("physicsUnits", "physics", "Одиниці вимірювання SI", "Величини, одиниці і як їх виразити через основні, картки і тест."),
  chemistryNames: deckLink("chemistryNames", "chemistry", "Тривіальні назви речовин", "Назва, формула і систематична назва, картки і тест."),
  geographyNomenclature: deckLink("geographyNomenclature", "geography", "Номенклатура материків", "Моря, гори, річки й озера кожного материка, картки і тест."),
  literatureWorks: deckLink("literatureWorks", "literature", "Твори і автори програми НМТ", "Усі твори програми за періодами, картки і тест."),
  chemistryElements: deckLink("chemistryElements", "chemistry", "Хімічні елементи: символ і назва", "Символи і назви елементів за ДСТУ, картки і тест."),
  biologyCell: deckLink("biologyCell", "biology", "Органели клітини", "Що робить кожна органела, картки і тест."),
  biologyVitamins: deckLink("biologyVitamins", "biology", "Вітаміни і гормони", "Авітамінози і залози, що виробляють гормони, картки і тест."),
  biologyScientists: deckLink("biologyScientists", "biology", "Вчені-біологи та їхні відкриття", "Хто що відкрив у біології, картки і тест."),
  biologyAnimals: deckLink("biologyAnimals", "biology", "Класи тварин", "Кит, кажан, мокриця: до якого класу належить тварина."),
  geographyCapitals: deckLink("geographyCapitals", "geography", "Країни і столиці", "Європа і світ, картки і тест."),
  geographyOblasts: deckLink("geographyOblasts", "geography", "Області України та обласні центри", "Усі області і АР Крим, картки і тест."),
  physicsConstants: deckLink("physicsConstants", "physics", "Фізичні сталі", "Значення і одиниці, звірені з CODATA, картки і тест."),
  physicsInstruments: deckLink("physicsInstruments", "physics", "Вимірювальні прилади", "Що вимірює кожен прилад, картки і тест."),
  physicsScientists: deckLink("physicsScientists", "physics", "Вчені-фізики та їхні відкриття", "Закони і відкриття фізиків, картки і тест."),
  mathTrigonometry: deckLink("mathTrigonometry", "math", "Значення тригонометричних функцій", "sin, cos, tg і ctg основних кутів, картки і тест."),
  englishForms: deckLink("englishForms", "english", "Неправильна множина і ступені порівняння", "Child – children, good – better – best: картки і тест."),
  germanArticles: deckLink("germanArticles", "german", "Артиклі der, die, das", "Рід німецьких іменників з перекладом, картки і тест."),
  frenchGender: deckLink("frenchGender", "french", "Рід французьких іменників", "Le чи la: іменники, у яких легко помилитися."),
  spanishGender: deckLink("spanishGender", "spanish", "Рід іспанських іменників", "El чи la: іменники-винятки, картки і тест."),
  ukrainianGender: deckLink("ukrainianGender", "ukrainian", "Рід іменників", "Біль, путь, кашне: рід слів, у яких помиляються."),
  literatureCharacters: deckLink("literatureCharacters", "literature", "Персонажі творів", "З якого твору персонаж, картки і тест."),
  historyMonuments: deckLink("historyMonuments", "history", "Пам'ятки культури", "Де і коли збудовано чи створено, картки і тест."),
  hub: {
    kind: "НМТ-2027",
    title: "Скільки днів до НМТ-2027 і план підготовки",
    text: "Лічильник днів і калькулятор: скільки карток на день вчити, щоб устигнути.",
    href: toolPaths.hub,
    go: "Порахувати план",
  },
  history: {
    kind: "Предмет",
    title: "Підготовка до НМТ з історії України",
    text: "Як виглядає тест, план по місяцях і всі колоди з історії.",
    href: toolPaths.history,
    go: "До предмета",
  },
  dates: {
    kind: "Колода · Історія",
    title: "Дати з історії України",
    text: "Флеш-картки, тест на 20 дат і таблиця за періодами.",
    href: toolPaths.dates,
    go: "Вчити дати",
  },
  tests: {
    kind: "Тести · Історія",
    title: "Тести НМТ з історії України по темах",
    text: "Пробний тест з реальних завдань НМТ і тести з кожної теми програми.",
    href: toolPaths.tests,
    go: "Пройти тест",
  },
  stress: {
    kind: "Колода · Українська",
    title: "Наголоси НМТ: тренажер",
    text: "Флеш-картки і тест: слово, наголос і як його запам'ятати.",
    href: toolPaths.stress,
    go: "Тренувати наголоси",
  },
  formulas: {
    kind: "Колода · Математика",
    title: "Формули НМТ з математики",
    text: "Що є в довідці НМТ, а що треба знати напам'ять: картки і тест.",
    href: toolPaths.formulas,
    go: "Вчити формули",
  },
  persons: {
    kind: "Колода · Історія",
    title: "Персоналії з історії України",
    text: "Хто є хто: роки, події і чим відома кожна постать.",
    href: toolPaths.persons,
    go: "Вчити персоналії",
  },
  generator: {
    kind: "Інструмент · ШІ",
    title: "Генератор тестів і флеш-карток",
    text: "Встав свій конспект, і ШІ зробить з нього тест або картки.",
    href: toolPaths.generator,
    go: "Створити тест",
  },
};
