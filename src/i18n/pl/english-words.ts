import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "pl",
  group: "englishWords",
  deck: "englishWordsPl",
  path: localeConfig.pl.englishWords,
  updated: "2026-12-25",
  subjectName: "Język angielski",
  cardKind: "word",
  metaTitle: "Słówka angielskie: 200 słów według tematów, fiszki i test",
  metaDescription: "200 słówek angielskich od A1 do B2 według tematów, z tłumaczeniem i wymową: tabela, fiszki i test z 20 pytań. Za darmo, bez rejestracji.",
  breadcrumb: "Słówka angielskie",
  eyebrow: "Angielski · Darmowe fiszki",
  titleHtml: "Słówka angielskie: <em>200 słów z fiszkami i testem</em>",
  lead: "Słówka z dziesięciu codziennych tematów, od A1 do B2, każde z tłumaczeniem, wymową i poziomem. Ucz się ich z fiszek, sprawdź się w teście i znajdź dowolne słowo w tabeli.",
  facts: ["200 słów, 10 tematów", "Poziomy A1–B2", "Za darmo, bez rejestracji"],
  primaryCta: "Rozwiąż test z 20 słówek",
  secondaryCta: "Fiszki z własnych notatek",
  ask: { card: "Co to znaczy?", which: "{x}: co znaczy to słowo?", what: "{x}: jak to powiedzieć po angielsku?" },
  table: {
    title: "Słówka angielskie według tematów z tłumaczeniem",
    text: "Każdy temat zaczyna się od łatwych słów (A1), a kończy na trudniejszych. Ostatnia kolumna podaje wymowę brytyjską i poziom. Wpisz w wyszukiwarkę poziom, na przykład B1, żeby zobaczyć tylko słowa z tego poziomu.",
    columns: ["Po angielsku", "Po polsku", "Wymowa i poziom"],
    searchLabel: "Znajdź słówko",
    searchPlaceholder: "Wpisz słowo lub poziom: kitchen, B1…",
    searchEmpty: "Żadne słówko nie pasuje do „{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Test ze słówek angielskich",
    text: "Za każdym razem nowy zestaw 20 pytań w obie strony: z angielskiego i na angielski. Błędne odpowiedzi pochodzą z tego samego tematu, więc zgadywanie nie pomaga.",
    quizTitle: "Quiz · słówka angielskie",
  },
  save: {
    eyebrow: "Twoja lista słówek też się nada",
    title: "Słówka, które ciągle ci uciekają, <em>wracają częściej</em>",
    text: "Wklej listę słówek z działu, który teraz przerabiasz, a w pół minuty dostaniesz quiz i fiszki. Zapisz je w Fluxo: przypomni ci o powtórce tuż przed tym, jak wylecą z głowy.",
    cta: "Zrób fiszki ze swoich notatek",
  },
  tips: {
    title: "Jak uczyć się słówek z angielskiego, żeby zostały w głowie",
    text: "Cztery nawyki, które działają z Fluxo i bez.",
    items: [
      {
        title: "Bierz po jednym temacie",
        text: "Dwadzieścia słów o kuchni albo lotnisku trzyma się razem lepiej niż dwadzieścia przypadkowych. Wybierz temat nad fiszką i zostań przy nim przez dzień lub dwa.",
      },
      {
        title: "Ćwicz z polskiego na angielski",
        text: "Rozpoznać słowo to ta łatwiejsza połowa. Spójrz na tłumaczenie i powiedz słowo po angielsku, zanim sprawdzisz: tego kierunku potrzebujesz, gdy mówisz i piszesz.",
      },
      {
        title: "Mów słówka na głos",
        text: "Słowa takie jak cupboard, knife czy island brzmią inaczej, niż sugeruje pisownia. Powiedz je raz, patrząc na wymowę, a nie utrwalisz błędu.",
      },
      {
        title: "Wróć po kilku dniach",
        text: "Test zaraz po przeczytaniu sprawdza pamięć krótkotrwałą. Ten sam test po trzech–sześciu dniach pokaże, które słowa naprawdę już znasz.",
      },
    ],
  },
  faqTitle: "Słówka angielskie: najczęstsze pytania",
  faq: [
    {
      question: "Ile słów angielskich należy do poziomów A1, A2, B1 i B2?",
      answer: "Nie ma jednej oficjalnej listy. CEFR-J Vocabulary Profile, z którego korzysta ta strona, zalicza około 1160 słów do poziomu A1, 1410 do A2, 2450 do B1 i 2780 do B2. Na tej stronie jest 200 słów: to wybór z dziesięciu codziennych tematów, a nie cała lista.",
    },
    {
      question: "Skąd pochodzą poziomy, tłumaczenia i wymowa?",
      answer: "Poziom to ten, który danemu słowu przypisuje CEFR-J Vocabulary Profile z Tokijskiego Uniwersytetu Studiów Zagranicznych. Każde tłumaczenie ma potwierdzenie w angielskim Wiktionary: jest tam wśród tłumaczeń angielskiego słowa albo jego własne hasło objaśnia je tym słowem. Stamtąd pochodzi też wymowa, w całej tabeli zapisana w jednej notacji.",
    },
    {
      question: "Jak czytać zapis wymowy?",
      answer: "To międzynarodowy alfabet fonetyczny dla brytyjskiej odmiany angielskiego. Znak ˈ stoi przed sylabą akcentowaną, ː oznacza długą samogłoskę, a głoskę w nawiasie można pominąć: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Czy można się uczyć bez rejestracji?",
      answer: "Tak. Fiszki, test i tabela działają w przeglądarce, bez zakładania konta i bez limitów. Logujesz się tylko po to, żeby zapisać zestaw w Fluxo.",
    },
  ],
  relatedTitle: "Ucz się dalej",
  related: [
    {
      kind: "Darmowe fiszki",
      title: "Czasowniki nieregularne",
      text: "102 czasowniki z trzema formami i tłumaczeniem, fiszki i test.",
      go: "Otwórz czasowniki",
      target: "englishVerbs",
    },
    {
      kind: "Darmowe narzędzie",
      title: "Fiszki z twoich notatek",
      text: "Wklej dowolny tekst, a AI zrobi z niego fiszki albo quiz.",
      go: "Otwórz narzędzie",
      target: "generator",
    },
    {
      kind: "Aplikacja",
      title: "Fluxo w telefonie",
      text: "Twoje zestawy z przypomnieniami o powtórkach na iPhonie i Androidzie.",
      go: "Pobierz",
      target: "download",
    },
  ],
};
