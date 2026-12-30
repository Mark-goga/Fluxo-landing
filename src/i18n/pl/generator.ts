import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "pl",
  routePath: localeConfig.pl.generator,
  metaTitle: "Fiszki online za darmo: generator fiszek AI z notatek",
  metaDescription: "Wklej notatki lub tekst z PDF i zrób fiszki do nauki albo test z wyjaśnieniami. Za darmo i bez rejestracji. Fluxo przypomni je, zanim zapomnisz.",
  breadcrumbs: [
    { label: "Fluxo", href: "/pl/" },
    { label: "Generator fiszek AI" },
  ],
  eyebrow: "Darmowe narzędzie · AI",
  titleHtml: "Fiszki online z notatek: <em>darmowy generator fiszek AI</em>",
  lead: "Wklej notatki z wykładu, rozdział podręcznika albo własne streszczenie i od razu ucz się tutaj z fiszek lub testu. Bez rejestracji, a Fluxo może przypominać ci fiszki, zanim je zapomnisz.",
  facts: ["Bez rejestracji", "Dowolny język", "Fiszki albo test"],
  tool: {
    page: "pl/generator-fiszek",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotosynteza\nFotosynteza to proces, w którym energia świetlna jest przekształcana w energię chemiczną zmagazynowaną w glukozie. Zachodzi w chloroplastach, głównie w komórkach miękiszu asymilacyjnego liścia.\n\nFaza zależna od światła przebiega w błonach tylakoidów. Chlorofil pochłania światło, woda ulega rozkładowi (fotoliza), a jako produkt uboczny uwalnia się tlen. W tej fazie powstają ATP i NADPH.\n\nCykl Calvina (faza niezależna od światła) zachodzi w stromie chloroplastu. Wykorzystuje ATP i NADPH, aby związać dwutlenek węgla i wytworzyć z niego cukier. Enzym RuBisCO katalizuje pierwszy etap wiązania dwutlenku węgla.\n\nRównanie sumaryczne: 6CO2 + 6H2O + energia świetlna → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Gdzie przebiega faza zależna od światła?",
            options: ["W stromie", "W błonach tylakoidów", "W mitochondriach", "W ścianie komórkowej"],
            correct: [1],
            explanation: "W błonach tylakoidów. W stromie przebiega cykl Calvina.",
          },
          {
            type: "single",
            question: "Skąd pochodzi tlen uwalniany podczas fotosyntezy?",
            options: ["Z dwutlenku węgla", "Z glukozy", "Z wody", "Z RuBisCO"],
            correct: [2],
            explanation: "Woda ulega rozkładowi w fazie zależnej od światła, a tlen uwalnia się jako produkt uboczny.",
          },
          {
            type: "multiple",
            question: "Które cząsteczki przenoszą energię z fazy zależnej od światła do cyklu Calvina? Zaznacz wszystkie poprawne odpowiedzi.",
            options: ["ATP", "NADPH", "Glukoza", "Tlen"],
            correct: [0, 1],
            explanation: "ATP i NADPH. Glukoza powstaje w cyklu Calvina, a tlen jest produktem ubocznym.",
          },
          {
            type: "trueFalse",
            question: "RuBisCO katalizuje pierwszy etap wiązania dwutlenku węgla.",
            options: ["Prawda", "Fałsz"],
            correct: [0],
            explanation: "Prawda: RuBisCO wiąże dwutlenek węgla na początku cyklu Calvina.",
          },
        ],
      },
      flashcards: {
        cards: [
          {
            front: "W jaką energię fotosynteza przekształca energię świetlną?",
            back: "W energię chemiczną zmagazynowaną w glukozie",
          },
          {
            front: "Gdzie zachodzi fotosynteza?",
            back: "W chloroplastach, głównie w komórkach miękiszu asymilacyjnego liścia",
          },
          { front: "Gdzie przebiega faza zależna od światła?", back: "W błonach tylakoidów" },
          { front: "Skąd pochodzi uwalniany tlen?", back: "Z wody rozkładanej w fazie zależnej od światła" },
          { front: "Co powstaje w fazie zależnej od światła?", back: "ATP i NADPH" },
          {
            front: "Gdzie przebiega cykl Calvina i na czym polega?",
            back: "W stromie; wiąże dwutlenek węgla i wytwarza z niego cukier, zużywając ATP i NADPH",
          },
          { front: "RuBisCO", back: "Enzym, który katalizuje pierwszy etap wiązania dwutlenku węgla" },
        ],
      },
    },
    copy: {
      notesLabel: "Twoje notatki",
      clear: "Wyczyść",
      counter: "znaków",
      numberLocale: "pl-PL",
      modeLabel: "Utwórz",
      modeQuiz: "Quiz",
      modeCards: "Fiszki",
      privacy: "Twój tekst przetwarza AI, a po 7 dniach zostaje usunięty. Nikt inny go nie widzi.",
      cardLabel: "Fiszka",
      emptyQuiz: "Z tych notatek nie ma jeszcze quizu.",
      emptyCards: "Z tych notatek nie ma jeszcze fiszek.",
      makeQuiz: "Zrób też quiz",
      makeCards: "Zrób też fiszki",
      aiWarning: "AI może pomylić liczby i nazwy. Przed egzaminem porównaj fiszki z podręcznikiem.",
      saveCta: "Zapisz i powtarzaj w Fluxo",
      saveNote: "Fluxo przechowuje notatki razem z fiszkami i quizem i przypomina je dokładnie wtedy, gdy zaczynasz zapominać.",
      regenerate: "Użyj innych notatek",
      cardLabels: {
        flip: "Odwróć fiszkę",
        forgot: "Powtórz",
        remember: "Umiem",
        of: "z",
        done: "Znasz wszystkie fiszki z tej rundy. Jeszcze jedna runda utrwali je na dłużej.",
        restart: "Jeszcze jedna runda",
      },
      runtime: {
        placeholder: {
          quiz: "Wklej tu notatki: akapit z podręcznika, wykład albo własne streszczenie. Najlepiej działa jeden temat naraz.",
          flashcards: "Wklej słówka z tłumaczeniem albo pojęcia z definicjami:\nachieve — osiągać\nosmoza — przenikanie wody przez błonę\nAlbo po prostu notatki.",
        },
        submit: { quiz: "Utwórz quiz", flashcards: "Utwórz fiszki" },
        generating: "Trwa tworzenie… 10–20 sekund",
        sample: "Tak będzie wyglądać wynik",
        sampleText: "Ten przykład powstał z notatek z biologii o fotosyntezie.",
        ready: "Twój wynik jest gotowy",
        readyText: "Powstał z twoich notatek.",
        cardHint: "Dotknij, aby sprawdzić",
        used: "Wykorzystano {used}/{limit}",
        quota: "Bez konta limit generowań to {limit} dziennie.",
        quotaLeft: "Pozostało: {left}.",
        quotaEmpty: "Dzisiejsze darmowe generowania się skończyły. W Fluxo dostaniesz darmowe kredyty na kolejne.",
        tooShortHint: "Dodaj jeszcze kilka zdań – jedna linijka to za mało na fiszki.",
        signInCta: "Zaloguj się do Fluxo",
        failures: {
          tooShort: "Te notatki są za krótkie. Dodaj kilka zdań z faktami, pojęciami albo datami.",
          tooLong: "Te notatki są za długie na jeden raz. Podziel je na części do 6000 znaków.",
          limit: "Bez konta masz 3 generowania dziennie, a dzisiejsze już się skończyły. Zaloguj się do Fluxo, aby korzystać dalej z darmowych kredytów.",
          busy: "Darmowe narzędzie jest dziś przeciążone. Spróbuj jutro albo zaloguj się do Fluxo, gdzie ten limit nie obowiązuje.",
          unavailable: "AI teraz nie odpowiada. Spróbuj ponownie za minutę – ta próba się nie liczy.",
          off: "Narzędzie jest chwilowo wyłączone. Spróbuj później.",
          captcha: "Nie udało się sprawdzić, czy nie jesteś botem. Odśwież stronę i spróbuj ponownie.",
          network: "Brak połączenia z serwerem. Sprawdź internet i spróbuj ponownie.",
          generic: "Coś poszło nie tak. Spróbuj ponownie.",
        },
        quizLabels: {
          question: "Pytanie",
          of: "z",
          next: "Następne pytanie",
          check: "Sprawdź",
          finish: "Zobacz wynik",
          right: "Dobrze",
          wrong: "Nie do końca",
          score: "Poprawnie",
          multiple: "Więcej niż jedna odpowiedź jest poprawna",
          result: "Poprawne odpowiedzi: {ok} z {all}",
          again: "Rozwiąż jeszcze raz",
          mistakesAgain: "Powtórz błędy",
          statQuestions: "Pytania",
          statAccuracy: "Dokładność",
          statTime: "Czas",
          mistakesTitle: "Warto spojrzeć jeszcze raz",
          perfect: "Bez błędów. Wróć do quizu za kilka dni – wtedy zobaczysz, co zostanie w pamięci.",
        },
      },
    },
  },
  save: {
    eyebrow: "Zachowaj to, co powstało",
    title: "Ucz się skuteczniej z <em>Fluxo</em>",
    text: "Trzymaj quizy, fiszki i notatki w jednym miejscu. Fluxo przypomni, kiedy wrócić do materiału i go powtórzyć, żeby wiedza została z tobą na długo.",
    cta: "Zapisz w aplikacji",
    fineprint: "Dostępne w przeglądarce, na Androidzie i iPhonie.",
    curve: {
      labels: ["dziś", "+2 dni", "+6 dni", "+2 tygodnie", "+1 miesiąc"],
      withLabel: "z powtórkami w Fluxo",
      withoutLabel: "przeczytane raz",
      ariaLabel: "Wykres pamięci: po jednym przeczytaniu po dwóch tygodniach prawie nic nie zostaje; z powtórkami w Fluxo poziom zapamiętania za każdym razem wraca do 100% i spada wolniej.",
    },
  },
  steps: {
    title: "Jak zrobić fiszki z notatek",
    items: [
      {
        title: "Wklej notatki",
        text: "Akapit albo kilka stron: notatki z wykładu, rozdział podręcznika, własne streszczenie albo tekst skopiowany z PDF. Do 6000 znaków naraz.",
      },
      {
        title: "Odbierz fiszki albo test",
        text: "W 10–20 sekund: jeden fakt na fiszkę albo pytania z wyjaśnieniami, oparte na twoim tekście.",
      },
      {
        title: "Fluxo przypomina je w porę",
        text: "Zapisz zestaw, a każda fiszka będzie wracać według harmonogramu, aż zapamiętasz ją na dobre – na długo po jutrzejszej kartkówce.",
      },
    ],
  },
  tips: {
    title: "Jak zrobić lepsze fiszki do nauki",
    text: "Fiszka jest tak dobra jak notatki, z których powstała. Te wskazówki sprawdzą się w każdej aplikacji do fiszek.",
    items: [
      {
        title: "Jeden temat naraz",
        text: "Notatki o jednym procesie dają konkretne fiszki. Trzy rozdziały naraz – ogólnikowe.",
      },
      {
        title: "Zostaw pojęcia i liczby",
        text: "Nazwy, definicje, daty i wzory to najlepszy materiał na fiszki. Nie wycinaj ich, żeby zaoszczędzić miejsce.",
      },
      {
        title: "Pisz pełnymi zdaniami",
        text: "Notatka „cykl Calvina → stroma” da gorszą fiszkę niż zdanie „Cykl Calvina zachodzi w stromie”.",
      },
      {
        title: "Jeden fakt na fiszkę",
        text: "Jeśli odpowiedź na fiszce ma trzy części, podziel ją. Będziesz dokładnie wiedzieć, którą część wciąż zapominasz.",
      },
      {
        title: "Sprawdź się znowu po kilku dniach",
        text: "Test zaraz po przeczytaniu sprawdza dzisiejszą pamięć. Ten sam test po 3–6 dniach pokazuje, co zostanie w głowie do egzaminu.",
      },
    ],
  },
  limits: {
    title: "Limity darmowego narzędzia",
    items: [
      {
        value: "3",
        title: "generowania dziennie bez konta",
        text: "Zaloguj się do Fluxo, aby dostać darmowe kredyty i więcej generowań.",
      },
      {
        value: "7 dni",
        title: "przechowujemy twój tekst",
        text: "Potem zostaje usunięty. Przetwarza go dostawca AI, a na stronie nigdy nie jest publikowany.",
      },
      {
        value: "AI",
        title: "może się mylić",
        text: "Zwłaszcza w liczbach i nazwach. Każda fiszka jest krótka, więc sprawdzenie zajmuje kilka sekund.",
      },
    ],
  },
  faqTitle: "Generator fiszek AI – częste pytania",
  faq: [
    {
      question: "Czy generator fiszek jest darmowy i czy trzeba zakładać konto?",
      answer: "Jest darmowy i nie wymaga konta: bez niego masz 3 generowania dziennie. Darmowe konto w Fluxo daje więcej i zachowuje wszystko, co utworzysz.",
    },
    {
      question: "Ile fiszek powstanie z moich notatek?",
      answer: "To zależy od notatek: krótki akapit daje 2–4 fiszki, kilka stron – do 15 fiszek albo 8 pytań testowych. AI nie dopisuje faktów, których nie ma w twoim tekście.",
    },
    {
      question: "Jak zrobić fiszki z PDF?",
      answer: "Na tej stronie działa tylko tekst – możesz go skopiować z PDF i wkleić. Aplikacja Fluxo importuje pliki PDF, dokumenty Word i zdjęcia notatek, a z PDF-a i Worda od razu przygotuje fiszki.",
    },
    {
      question: "Czy generator działa po polsku?",
      answer: "Tak. Fiszki i pytania powstają w języku twoich notatek: po polsku, angielsku, niemiecku, hiszpańsku, ukraińsku i w wielu innych.",
    },
    {
      question: "Czym to się różni od innych generatorów fiszek AI?",
      answer: "Większość kończy na samych fiszkach. Fluxo planuje powrót każdej fiszki tuż przed tym, jak ją zapomnisz, i przypomina tylko wtedy, gdy jest coś do powtórki.",
    },
    {
      question: "Czy ktoś widzi moje notatki?",
      answer: "Nie. Twój tekst przetwarza AI, nigdzie nie jest publikowany i po 7 dniach zostaje usunięty.",
    },
  ],
  relatedTitle: "Czytaj dalej",
  related: [
    {
      kind: "Darmowe fiszki",
      title: "Czasowniki nieregularne w angielskim",
      text: "Pełna tabela z tłumaczeniem, fiszki i test.",
      go: "Ucz się czasowników",
      href: localeConfig.pl.englishVerbs,
    },
    {
      kind: "Aplikacja",
      title: "Fluxo na iPhone’a, Androida i do przeglądarki",
      text: "Notatki, fiszki i powtórki rozłożone w czasie w jednym miejscu.",
      href: "/pl/download/",
      go: "Pobierz Fluxo",
    },
  ],
};
