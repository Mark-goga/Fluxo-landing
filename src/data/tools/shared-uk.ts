// Copy shared by the Ukrainian tool and NMT deck pages.
import { webAppLinks } from "@site/config/stores";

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
  generator: "/uk/henerator-testiv/",
} as const;

export const subjectsUk = {
  history: {
    label: "Історія України",
    href: toolPaths.history,
    source: "https://testportal.gov.ua/istoriya-ukrayiny-2025/",
  },
  ukrainian: {
    label: "Українська мова",
    source: "https://testportal.gov.ua/ukrayinska-mova-2025/",
  },
  math: {
    label: "Математика",
    source: "https://testportal.gov.ua/matematyka-2026/",
  },
} as const;

export const nmtOverviewSource = "https://testportal.gov.ua/osnovne-pro-nmt-2026/";

export const UPDATED_UK = "4 грудня 2026";
export const UPDATED_ISO = "2026-12-04";

export const SOURCE_LABEL_UK = "програма і характеристика тесту на сайті УЦОЯО";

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
  done: "Усі картки цього кола запам'ятав. Ще коло — і вони протримаються довше.",
  restart: "Ще коло",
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
  perfect: "Без жодної помилки. Повтори за кілька днів — тоді й видно, що залишилось надовго.",
  zoomClose: "Закрити зображення",
};

// The NMT-format test page adds hints for its matching, order and three-of-seven tasks.
export const nmtQuizLabelsUk = {
  ...quizLabelsUk,
  multiple: "Обери три відповіді із семи.",
  order: "Натискай події по черзі: першою — найдавнішу.",
  match: "Для кожного рядка 1–4 обери одну літеру. Одна літера зайва.",
  result: "{ok} з {all} завдань правильно",
  again: "Новий набір",
  perfect: "Жодної помилки. Візьми іншу тему або пройди пробний тест на 30 завдань.",
};

// Official NMT tests of past years: one page a year (scripts/nmt/import.ts).
export const officialPathUk = (year: number) => `/uk/nmt/istoriia-ukrainy/nmt-${year}/`;

export const officialCopyUk = {
  rightAnswer: "Правильна відповідь:",
  share: "Так відповіли {value} учасників НМТ.",
  commonMistake: "Найчастіша помилка — {letter} ({value}).",
  fullScore: "Повністю правильно — {value} учасників НМТ.",
  noStats: "",
};

export type RelatedLink = { kind: string; title: string; text: string; href: string; go: string };

export const relatedUk: Record<keyof typeof toolPaths, RelatedLink> = {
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
