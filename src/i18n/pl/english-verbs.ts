import type { StudyDeckContent } from "@site/data/tools/study-decks/types";
import { localeConfig } from "@site/config/locales";

export const englishVerbs: StudyDeckContent = {
  locale: "pl",
  group: "englishVerbs",
  deck: "englishVerbsPl",
  path: localeConfig.pl.englishVerbs,
  subjectName: "Język angielski",
  cardKind: "word",
  metaTitle: "Czasowniki nieregularne angielski: tabela, fiszki, test",
  metaDescription: "Lista 102 angielskich czasowników nieregularnych z tłumaczeniem: tabela trzech form do druku, fiszki i test z 20 pytań. Za darmo, bez rejestracji.",
  breadcrumb: "Czasowniki nieregularne",
  eyebrow: "Angielski · Darmowe fiszki",
  titleHtml: "Czasowniki nieregularne w angielskim: <em>tabela, fiszki i test</em>",
  lead: "Ponad sto czasowników nieregularnych z tłumaczeniem, pogrupowanych według tego, jak zmieniają się ich formy. Ucz się z fiszek, sprawdź się w teście przed kartkówką, a tabelę wydrukuj i trzymaj pod ręką jak ściągę.",
  facts: ["102 czasowniki", "Z tłumaczeniem", "Za darmo, bez rejestracji"],
  primaryCta: "Rozwiąż test z 20 czasowników",
  secondaryCta: "Fiszki z własnych notatek",
  ask: {
    card: "Druga i trzecia forma?",
    which: "{x}: podaj drugą i trzecią formę",
    what: "{x}: jaki to czasownik?",
  },
  table: {
    title: "Lista czasowników nieregularnych z tłumaczeniem",
    text: "Bezokolicznik (I forma), Past Simple (II forma) i Past Participle (III forma) z polskim tłumaczeniem. Tam, gdzie angielski brytyjski i amerykański się różnią, podajemy obie formy po ukośniku.",
    columns: ["Bezokolicznik", "Past Simple — Past Participle", "Tłumaczenie"],
    searchLabel: "Znajdź czasownik",
    searchPlaceholder: "Wpisz czasownik: go, went, gone…",
    searchEmpty: "Żaden czasownik nie pasuje do „{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Test z czasowników nieregularnych",
    text: "Za każdym razem nowy zestaw 20 pytań: do czasownika dobierz jego formy albo po formach rozpoznaj czasownik. Błędne odpowiedzi pochodzą z tej samej grupy, więc zgadywanie nic nie da.",
    quizTitle: "Quiz · czasowniki nieregularne",
  },
  save: {
    eyebrow: "Twoja lista słówek też się nada",
    title: "Czasowniki, które ciągle ci uciekają, <em>wracają częściej</em>",
    text: "Wklej listę słówek z lekcji albo z podręcznika, a w pół minuty dostaniesz quiz i fiszki. Zapisz je w Fluxo: przypomni ci o powtórce tuż przed tym, jak zaczniesz zapominać.",
    cta: "Zrób fiszki ze swoich notatek",
  },
  tips: {
    title: "Jak nauczyć się czasowników nieregularnych",
    text: "Cztery sposoby, które działają także bez Fluxo.",
    items: [
      {
        title: "Ucz się grupami, nie alfabetycznie",
        text: "cut — cut — cut, put — put — put: kiedy widać, że formy są takie same, dziesięć czasowników zapamiętuje się jak jeden. Tabela wyżej jest ułożona właśnie tak.",
      },
      {
        title: "Powtarzaj trzy formy na głos",
        text: "begin — began — begun ma swój rytm. To, co powiesz na głos, zostaje w pamięci lepiej niż to, co tylko przeczytasz.",
      },
      {
        title: "Wyłapuj je w tekstach",
        text: "Piosenki, seriale, czytanki z podręcznika: gdy zauważysz formę przeszłą, przypomnij sobie dwie pozostałe. Na egzaminie ósmoklasisty i na maturze formy czasowników sprawdzają zadania na znajomość środków językowych.",
      },
      {
        title: "Wróć do nich po kilku dniach",
        text: "Test zaraz po przeczytaniu sprawdza pamięć krótkotrwałą. Ten sam test po trzech–sześciu dniach pokaże, co zostanie w głowie do kartkówki albo sprawdzianu.",
      },
    ],
  },
  faqTitle: "Czasowniki nieregularne: najczęstsze pytania",
  faq: [
    {
      question: "Ile jest czasowników nieregularnych w języku angielskim?",
      answer: "Około dwustu, ale większość z nich pojawia się rzadko. Nieco ponad setka z tej listy wystarcza do niemal wszystkich tekstów, ćwiczeń i sprawdzianów w szkole.",
    },
    {
      question: "Dlaczego niektóre czasowniki mają dwie formy?",
      answer: "Angielski brytyjski i amerykański czasem się różnią: learnt i learned, dreamt i dreamed. Obie formy są poprawne, dlatego w tabeli podajemy obie.",
    },
    {
      question: "Czy można się uczyć bez rejestracji?",
      answer: "Tak. Fiszki, test i tabela działają w przeglądarce, bez zakładania konta i bez limitów.",
    },
    {
      question: "Skąd pochodzą formy i tłumaczenia?",
      answer: "Formy sprawdzono w wykazie angielskich czasowników nieregularnych w Wiktionary, a każde tłumaczenie wśród polskich tłumaczeń hasła danego czasownika w Wiktionary. Link do źródła jest pod tabelą.",
    },
  ],
  relatedTitle: "Ucz się dalej",
  related: [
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
