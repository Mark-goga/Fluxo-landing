import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "cs",
  routePath: localeConfig.cs.generator,
  metaTitle: "Kartičky na učení: AI generátor zdarma z poznámek",
  metaDescription: "Kartičky na učení online zdarma: vlož poznámky a AI z nich udělá kartičky nebo kvíz s vysvětlením. Bez registrace. Ulož do Fluxo a opakuj včas.",
  breadcrumbs: [
    { label: "Fluxo", href: "/cs/" },
    { label: "Kartičky na učení" },
  ],
  eyebrow: "Nástroj zdarma · AI",
  titleHtml: "Kartičky na učení z poznámek: <em>AI generátor zdarma</em>",
  lead: "Vlož výpisky z přednášky, kapitolu z učebnice nebo vlastní shrnutí a hned se z nich uč: kartičky na učení nebo kvíz vzniknou přímo tady. Bez registrace, a Fluxo ti kartičky vrátí dřív, než je zapomeneš.",
  facts: ["Bez registrace", "V jakémkoli jazyce", "Kartičky nebo kvíz"],
  tool: {
    page: "cs/karticky-na-uceni",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotosyntéza\nFotosyntéza přeměňuje světelnou energii na chemickou energii uloženou v glukose. Probíhá v chloroplastech, většinou v buňkách mezofylu listu.\n\nSvětelná fáze probíhá v membránách tylakoidů. Chlorofyl pohlcuje světlo, voda se štěpí a jako vedlejší produkt se uvolňuje kyslík. Při těchto reakcích vznikají ATP a NADPH.\n\nCalvinův cyklus probíhá ve stromatu. Využívá ATP a NADPH k fixaci oxidu uhličitého do cukru. První krok fixace uhlíku katalyzuje enzym RuBisCO.\n\nCelkově: 6CO2 + 6H2O + světelná energie → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Kde probíhá světelná fáze fotosyntézy?",
            options: ["Ve stromatu", "V membránách tylakoidů", "V mitochondriích", "V buněčné stěně"],
            correct: [1],
            explanation: "V membránách tylakoidů. Ve stromatu probíhá až Calvinův cyklus.",
          },
          {
            type: "single",
            question: "Odkud pochází kyslík uvolňovaný při fotosyntéze?",
            options: ["Z oxidu uhličitého", "Z glukosy", "Z vody", "Z enzymu RuBisCO"],
            correct: [2],
            explanation: "Voda se štěpí ve světelné fázi a kyslík se uvolňuje jako vedlejší produkt.",
          },
          {
            type: "multiple",
            question: "Které molekuly přenášejí energii ze světelné fáze do Calvinova cyklu? Vyber všechny správné odpovědi.",
            options: ["ATP", "NADPH", "Glukosa", "Kyslík"],
            correct: [0, 1],
            explanation: "ATP a NADPH. Glukosa je výsledek Calvinova cyklu a kyslík je vedlejší produkt.",
          },
          {
            type: "trueFalse",
            question: "Enzym RuBisCO katalyzuje první krok fixace uhlíku.",
            options: ["Pravda", "Nepravda"],
            correct: [0],
            explanation: "Pravda: RuBisCO naváže oxid uhličitý na začátku Calvinova cyklu.",
          },
        ],
      },
      flashcards: {
        cards: [
          {
            front: "Na co fotosyntéza přeměňuje světelnou energii?",
            back: "Na chemickou energii uloženou v glukose",
          },
          { front: "Kde probíhá fotosyntéza?", back: "V chloroplastech, většinou v buňkách mezofylu listu" },
          { front: "Kde probíhá světelná fáze?", back: "V membránách tylakoidů" },
          { front: "Odkud pochází uvolněný kyslík?", back: "Z vody, která se štěpí ve světelné fázi" },
          { front: "Co vzniká ve světelné fázi?", back: "ATP a NADPH" },
          {
            front: "Kde probíhá Calvinův cyklus a co dělá?",
            back: "Ve stromatu; pomocí ATP a NADPH fixuje oxid uhličitý do cukru",
          },
          { front: "RuBisCO", back: "Enzym, který katalyzuje první krok fixace uhlíku" },
        ],
      },
    },
    copy: {
      notesLabel: "Tvoje poznámky",
      placeholder: "Vlož sem poznámky: odstavec z učebnice, přednášku nebo vlastní shrnutí. Nejlépe funguje jedno téma najednou.",
      pasteExample: "Vložit ukázku",
      clear: "Smazat",
      counter: "znaků",
      numberLocale: "cs-CZ",
      modeLabel: "Vytvořit",
      modeQuiz: "Kvíz",
      modeCards: "Kartičky",
      privacy: "Tvůj text zpracuje AI a po 7 dnech se smaže. Nikdo jiný ho neuvidí.",
      tabQuiz: "Kvíz",
      tabCards: "Kartičky",
      quizTitle: "Kvíz z tvých poznámek",
      emptyQuiz: "Z těchto poznámek zatím žádný kvíz nevznikl.",
      emptyCards: "Z těchto poznámek zatím žádné kartičky nevznikly.",
      makeQuiz: "Vytvořit i kvíz",
      makeCards: "Vytvořit i kartičky",
      aiWarning: "AI se může splést v číslech a jménech. Před zkouškou si kartičky ověř v učebnici.",
      saveCta: "Uložit a opakovat ve Fluxo",
      saveNote: "Fluxo uloží tvoje poznámky spolu s kartičkami a kvízem a vrátí ti je přesně ve chvíli, kdy začínáš zapomínat.",
      regenerate: "Použít jiné poznámky",
      cardLabels: {
        flip: "Otočit kartičku",
        forgot: "Zapomenuto",
        remember: "Pamatuji si",
        of: "z",
        done: "Všechny kartičky z tohoto kola máš v hlavě. Ještě jedno kolo a vydrží ti déle.",
        restart: "Další kolo",
      },
      runtime: {
        submit: { quiz: "Vytvořit kvíz", flashcards: "Vytvořit kartičky" },
        generating: "Tvoří se… 10–20 sekund",
        sample: "Ukázka · takhle to dopadne",
        ready: "Hotovo · z tvých poznámek",
        cardHint: "Klepni a zkontroluj",
        quota: "Bez účtu: {limit} generování denně.",
        quotaLeft: "Zbývá: {left}.",
        quotaEmpty: "Dnešní bezplatná generování jsou vyčerpaná. Další získáš za bezplatné kredity ve Fluxo.",
        tooShortHint: "Přidej ještě pár vět, z jednoho řádku kartičky nevzniknou.",
        signInCta: "Přihlásit se do Fluxo",
        failures: {
          tooShort: "Poznámky jsou příliš krátké. Přidej pár vět s fakty, pojmy nebo daty.",
          tooLong: "Poznámky jsou na jedno zpracování příliš dlouhé. Rozděl je na části do 6 000 znaků.",
          limit: "Bez účtu máš 3 generování denně a dnešní už jsou vyčerpaná. Přihlas se do Fluxo a pokračuj na bezplatné kredity.",
          busy: "Bezplatný nástroj je dnes přetížený. Zkus to zítra, nebo se přihlas do Fluxo, kde tento limit neplatí.",
          unavailable: "AI teď neodpovídá. Zkus to za minutu, tento pokus se nezapočítal.",
          off: "Nástroj je zatím vypnutý. Zkus to později.",
          captcha: "Nepodařilo se ověřit, že nejsi robot. Načti stránku znovu a zkus to ještě jednou.",
          network: "Nelze se spojit se serverem. Zkontroluj připojení a zkus to znovu.",
          generic: "Něco se pokazilo. Zkus to znovu.",
        },
        quizLabels: {
          question: "Otázka",
          of: "z",
          next: "Další otázka",
          check: "Zkontrolovat",
          finish: "Zobrazit výsledek",
          right: "Správně.",
          wrong: "Ne tak docela.",
          score: "Správně",
          multiple: "Správných odpovědí je víc",
          result: "Správně {ok} z {all}",
          again: "Zkusit znovu",
          mistakesAgain: "Zopakovat chyby",
          mistakesTitle: "Stojí za další pokus",
          perfect: "Bez chyby. Zkus kvíz znovu za pár dní, uvidíš, co ti opravdu zůstalo v hlavě.",
        },
      },
    },
  },
  save: {
    eyebrow: "Nenech si to proklouznout",
    title: "Většina generátorů kartiček tady končí. <em>Fluxo jde dál.</em>",
    text: "Ulož sadu a objeví se v aplikaci Fluxo vedle poznámek, ze kterých vznikla. Každá kartička se vrací podle vlastního plánu, dřív, když ti vypadla z hlavy, později, když ti šla, a jen ve dnech, které si vybereš.",
    cta: "Vytvořit kartičky",
    fineprint: "Zdarma. Přihlas se přes Google, Apple nebo e-mail: nic se nevytváří dvakrát a nic se neztratí.",
    curve: {
      labels: ["dnes", "+2 dny", "+6 dní", "+2 týdny", "+1 měsíc"],
      withLabel: "s opakováním v aplikaci Fluxo",
      withoutLabel: "přečteno jednou",
      ariaLabel: "Graf paměti: po jednom přečtení z učiva za dva týdny téměř nic nezbude; s opakováním v aplikaci Fluxo se vybavování pokaždé vrátí na 100 % a slábne pomaleji.",
    },
  },
  steps: {
    title: "Jak udělat kartičky na učení z poznámek",
    items: [
      {
        title: "Vlož poznámky",
        text: "Odstavec nebo pár stran: výpisky z přednášky, kapitola z učebnice, vlastní shrnutí. Najednou až 6 000 znaků.",
      },
      {
        title: "Získej kartičky nebo kvíz",
        text: "Za 10–20 sekund: jeden fakt na kartičku, nebo otázky s vysvětlením převzatým z tvého vlastního textu.",
      },
      {
        title: "Fluxo je vrací",
        text: "Ulož sadu a každá kartička se vrací podle plánu, dokud ji nebudeš umět navždy, i dlouho po zítřejším testu.",
      },
    ],
  },
  tips: {
    title: "Jak mít lepší kartičky",
    text: "Kartička je jen tak dobrá jako poznámky, ze kterých vznikla. Tyhle rady platí pro jakýkoli nástroj na kartičky.",
    items: [
      {
        title: "Jedno téma na vložení",
        text: "Poznámky k jednomu ději dají přesné kartičky. Tři kapitoly najednou dají rozplizlé.",
      },
      {
        title: "Nech pojmy a čísla",
        text: "Jména, definice, data a vzorce dělají nejlepší kartičky. Nevyškrtávej je, aby zbylo místo.",
      },
      {
        title: "Piš celé věty",
        text: "Z „Calvinův cyklus → stroma“ se dobrá kartička dělá hůř než z „Calvinův cyklus probíhá ve stromatu.“",
      },
      {
        title: "Jeden fakt na kartičku",
        text: "Má-li odpověď tři části, rozděl ji. Hned uvidíš, kterou část pořád zapomínáš.",
      },
      {
        title: "Otestuj se znovu za pár dní",
        text: "Kvíz hned po čtení ověří dnešní paměť. Stejný kvíz za tři až šest dní ukáže, co vydrží až do zkoušky.",
      },
    ],
  },
  limits: {
    title: "Omezení bezplatného nástroje",
    items: [
      {
        value: "3",
        title: "generování denně bez účtu",
        text: "Přihlas se do Fluxo a získáš bezplatné kredity a další generování.",
      },
      {
        value: "7 dní",
        title: "uchováváme tvůj text",
        text: "Pak se smaže. Zpracovává ho poskytovatel AI a na webu se nikdy nezveřejní.",
      },
      {
        value: "AI",
        title: "se může mýlit",
        text: "Hlavně v číslech a jménech. Každá kartička je krátká, takže kontrola zabere pár vteřin.",
      },
    ],
  },
  faqTitle: "Časté otázky o generátoru kartiček",
  faq: [
    {
      question: "Jsou kartičky na učení online zdarma a musím se registrovat?",
      answer: "Jsou zdarma a účet nepotřebuješ: bez něj máš 3 generování denně. Bezplatný účet ve Fluxo dává víc generování a uchová všechno, co vytvoříš.",
    },
    {
      question: "Kolik kartiček dostanu?",
      answer: "Záleží na poznámkách: z krátkého odstavce vzniknou 2 až 4 kartičky, z několika stran až 15 kartiček nebo 8 otázek kvízu. AI nevymýšlí fakta, která ve tvém textu nejsou.",
    },
    {
      question: "Funguje to s PDF?",
      answer: "Na téhle stránce jen s textem. Aplikace Fluxo umí importovat PDF, dokumenty Word i fotky poznámek.",
    },
    {
      question: "Jak vytvořit kartičky na učení slovíček?",
      answer: "Vlož slovíčka s významy, třeba jedno na řádek. Kartičky vzniknou v jazyce tvých poznámek, takže funguje čeština, angličtina, němčina, ukrajinština a další jazyky.",
    },
    {
      question: "Čím se liší od jiných AI generátorů kartiček?",
      answer: "Většina skončí u kartiček. Fluxo naplánuje, aby se každá kartička vrátila těsně předtím, než by ti vypadla z hlavy, a připomene se jen tehdy, když je co opakovat.",
    },
    {
      question: "Uvidí někdo moje poznámky?",
      answer: "Ne. Tvůj text zpracuje AI, nikdy se nezveřejní a po 7 dnech se smaže.",
    },
  ],
  relatedTitle: "Čti dál",
  related: [
    {
      kind: "Aplikace",
      title: "Fluxo pro iPhone, Android a web",
      text: "Poznámky, kartičky a opakování s odstupem na jednom místě.",
      href: "/cs/download/",
      go: "Získat Fluxo",
    },
    {
      kind: "Fluxo",
      title: "Jak ti Fluxo pomáhá zapamatovat si, co se učíš",
      text: "Poznámky, kvízy a kartičky. Každé opakování přijde těsně předtím, než by ti informace vypadla z hlavy.",
      go: "Podívat se, jak to funguje",
      href: "/cs/",
    },
  ],
};
