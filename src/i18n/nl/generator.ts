import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "nl",
  routePath: localeConfig.nl.generator,
  metaTitle: "Flashcards maken met AI: gratis uit je notities",
  metaDescription: "Flashcards maken online en gratis: plak je notities en krijg kaarten of een quiz met uitleg. Zonder account. Fluxo laat ze terugkomen voor je ze vergeet.",
  breadcrumbs: [
    { label: "Fluxo", href: "/nl/" },
    { label: "Flashcards maken" },
  ],
  eyebrow: "Gratis tool · AI",
  titleHtml: "Flashcards maken met AI: <em>gratis uit je notities</em>",
  lead: "Plak je aantekeningen uit de les of het college, een hoofdstuk uit je boek of je eigen samenvatting en maak hier meteen flashcards of een quiz om mee te oefenen. Zonder account, en Fluxo laat de kaarten terugkomen voordat je ze vergeet.",
  facts: ["Zonder account", "In elke taal", "Flashcards of quiz"],
  tool: {
    page: "nl/flashcards-maken",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotosynthese\nBij fotosynthese wordt lichtenergie omgezet in chemische energie, die is opgeslagen in glucose. Het proces vindt plaats in de bladgroenkorrels, vooral in de cellen van het bladmoes.\n\nDe lichtreacties vinden plaats in de thylakoïdmembranen. Bladgroen neemt licht op, water wordt gesplitst en zuurstof komt vrij als bijproduct. Bij deze reacties ontstaan ATP en NADPH.\n\nDe Calvincyclus verloopt in het stroma. Daarbij worden ATP en NADPH gebruikt om koolstofdioxide vast te leggen in suiker. Het enzym RuBisCO katalyseert de eerste stap van de koolstofbinding.\n\nSamengevat: 6CO2 + 6H2O + lichtenergie → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Waar vinden de lichtreacties plaats?",
            options: ["In het stroma", "In de thylakoïdmembranen", "In de mitochondriën", "In de celwand"],
            correct: [1],
            explanation: "In de thylakoïdmembranen. De Calvincyclus is het deel dat in het stroma verloopt.",
          },
          {
            type: "single",
            question: "Waar komt de zuurstof vandaan die bij fotosynthese vrijkomt?",
            options: ["Koolstofdioxide", "Glucose", "Water", "RuBisCO"],
            correct: [2],
            explanation: "Water wordt tijdens de lichtreacties gesplitst en zuurstof komt vrij als bijproduct.",
          },
          {
            type: "multiple",
            question: "Welke moleculen brengen energie van de lichtreacties naar de Calvincyclus? Kies alle juiste antwoorden.",
            options: ["ATP", "NADPH", "Glucose", "Zuurstof"],
            correct: [0, 1],
            explanation: "ATP en NADPH. Glucose is wat de Calvincyclus maakt; zuurstof is een bijproduct.",
          },
          {
            type: "trueFalse",
            question: "RuBisCO katalyseert de eerste stap van de koolstofbinding.",
            options: ["Waar", "Niet waar"],
            correct: [0],
            explanation: "Waar: RuBisCO legt koolstofdioxide vast aan het begin van de Calvincyclus.",
          },
        ],
      },
      flashcards: {
        cards: [
          {
            front: "In welke energie zet fotosynthese lichtenergie om?",
            back: "In chemische energie, opgeslagen in glucose",
          },
          {
            front: "Waar vindt fotosynthese plaats?",
            back: "In de bladgroenkorrels, vooral in de cellen van het bladmoes",
          },
          { front: "Waar vinden de lichtreacties plaats?", back: "In de thylakoïdmembranen" },
          {
            front: "Waar komt de vrijgekomen zuurstof vandaan?",
            back: "Uit water, dat tijdens de lichtreacties wordt gesplitst",
          },
          { front: "Wat leveren de lichtreacties op?", back: "ATP en NADPH" },
          {
            front: "Waar verloopt de Calvincyclus en wat gebeurt daar?",
            back: "In het stroma; met ATP en NADPH wordt koolstofdioxide vastgelegd in suiker",
          },
          { front: "RuBisCO", back: "Het enzym dat de eerste stap van de koolstofbinding katalyseert" },
        ],
      },
    },
    copy: {
      notesLabel: "Je notities",
      clear: "Wissen",
      counter: "tekens",
      numberLocale: "nl-NL",
      modeLabel: "Maak",
      modeQuiz: "Quiz",
      modeCards: "Flashcards",
      privacy: "Je tekst wordt door AI verwerkt en na 7 dagen verwijderd. Niemand anders ziet je notities.",
      cardLabel: "Kaart",
      emptyQuiz: "Er is nog geen quiz van deze notities.",
      emptyCards: "Er zijn nog geen flashcards van deze notities.",
      makeQuiz: "Maak ook een quiz",
      makeCards: "Maak ook flashcards",
      aiWarning: "AI kan getallen en namen fout hebben. Controleer de kaarten aan de hand van je boek voor het examen.",
      saveCta: "Opslaan en herhalen in Fluxo",
      saveNote: "Fluxo bewaart je notities samen met de kaarten en de quiz en laat ze terugkomen als je ze begint te vergeten.",
      regenerate: "Andere notities gebruiken",
      cardLabels: {
        flip: "Draai de kaart om",
        forgot: "Herhalen",
        remember: "Ken ik",
        of: "van",
        done: "Je wist elke kaart in deze ronde nog. Met nog een ronde blijven ze langer hangen.",
        restart: "Nog een ronde",
      },
      runtime: {
        placeholder: {
          quiz: "Plak hier je notities: een stuk uit je boek, een college of je eigen samenvatting. Eén onderwerp tegelijk werkt het best.",
          flashcards: "Plak woorden met vertaling of begrippen met betekenis:\nachieve — bereiken\nosmose — water gaat door een membraan\nOf gewoon je notities.",
        },
        submit: { quiz: "Quiz maken", flashcards: "Flashcards maken" },
        generating: "Bezig… 10–20 seconden",
        sample: "Zo ziet je resultaat eruit",
        sampleText: "Dit voorbeeld komt uit biologienotities over fotosynthese.",
        ready: "Je resultaat is klaar",
        readyText: "Gemaakt van je notities.",
        cardHint: "Tik om te controleren",
        used: "{used}/{limit} gebruikt",
        quota: "Zonder account: {limit} keer per dag.",
        quotaLeft: "Nog {left}.",
        quotaEmpty: "Dat waren de gratis keren van vandaag. Met Fluxo krijg je gratis credits voor meer.",
        tooShortHint: "Voeg nog een paar zinnen toe: één regel is te weinig voor kaarten.",
        signInCta: "Inloggen bij Fluxo",
        failures: {
          tooShort: "Deze notities zijn te kort. Voeg een paar zinnen toe met feiten, begrippen of jaartallen.",
          tooLong: "Deze notities zijn te lang voor één keer. Splits ze in delen van maximaal 6.000 tekens.",
          limit: "Zonder account kun je 3 keer per dag een set maken en die zijn vandaag op. Log in bij Fluxo om door te gaan met gratis credits.",
          busy: "De gratis tool is vandaag druk. Probeer het morgen opnieuw, of log in bij Fluxo, waar deze limiet niet geldt.",
          unavailable: "De AI geeft nu geen antwoord. Probeer het over een minuut opnieuw; deze poging telt niet mee.",
          off: "De tool staat tijdelijk uit. Probeer het later opnieuw.",
          captcha: "We konden niet controleren of je geen bot bent. Laad de pagina opnieuw en probeer het nog eens.",
          network: "Geen verbinding met de server. Controleer je internetverbinding en probeer het opnieuw.",
          generic: "Er ging iets mis. Probeer het opnieuw.",
        },
        quizLabels: {
          question: "Vraag",
          of: "van",
          next: "Volgende vraag",
          check: "Controleren",
          finish: "Resultaat bekijken",
          right: "Goed",
          wrong: "Niet helemaal",
          score: "Goed",
          multiple: "Meer dan één antwoord is goed",
          result: "{ok} van {all} goed",
          again: "Nog een keer",
          mistakesAgain: "Fouten herhalen",
          statQuestions: "Vragen",
          statAccuracy: "Nauwkeurigheid",
          statTime: "Tijd",
          mistakesTitle: "Nog eens bekijken",
          perfect: "Geen fouten. Doe de quiz over een paar dagen nog eens: dan zie je wat blijft hangen.",
        },
      },
    },
  },
  save: {
    eyebrow: "Bewaar wat je maakt",
    title: "Leer effectiever met <em>Fluxo</em>",
    text: "Bewaar je quizzen, flashcards en notities op één plek. Fluxo herinnert je eraan wanneer het tijd is om de stof te herhalen, zodat je kennis lang blijft hangen.",
    cta: "Opslaan in de app",
    fineprint: "Beschikbaar op het web, Android en iPhone.",
    curve: {
      labels: ["vandaag", "+2 dagen", "+6 dagen", "+2 weken", "+1 maand"],
      withLabel: "met herhalingen in Fluxo",
      withoutLabel: "één keer gelezen",
      ariaLabel: "Geheugengrafiek: na één keer lezen is er na twee weken bijna niets meer over; met herhalingen in Fluxo komt het geheugen elke keer terug op 100% en vervaagt het langzamer.",
    },
  },
  steps: {
    title: "Zo maak je flashcards van je notities",
    items: [
      {
        title: "Plak je notities",
        text: "Een alinea of een paar pagina’s: aantekeningen uit de les, een hoofdstuk uit je boek, je eigen samenvatting. Tot 6.000 tekens per keer.",
      },
      {
        title: "Krijg kaarten of een quiz",
        text: "In 10–20 seconden: één feit per kaart, of vragen met uitleg uit je eigen tekst.",
      },
      {
        title: "Fluxo laat ze terugkomen",
        text: "Sla de set op en elke kaart komt volgens een schema terug tot je hem echt kent, ook lang na de toets van morgen.",
      },
    ],
  },
  tips: {
    title: "Zo krijg je betere flashcards",
    text: "Een kaart is maar zo goed als de notities erachter. Deze tips werken bij elke flashcardtool.",
    items: [
      {
        title: "Eén onderwerp per keer",
        text: "Notities over één proces geven scherpe kaarten. Drie hoofdstukken tegelijk geven vage kaarten.",
      },
      {
        title: "Houd begrippen en getallen erin",
        text: "Namen, definities, jaartallen en formules maken de beste kaarten. Haal ze er niet uit om ruimte te besparen.",
      },
      {
        title: "Schrijf hele zinnen",
        text: "“Calvincyclus → stroma” is lastiger om te zetten in een goede kaart dan “De Calvincyclus verloopt in het stroma.”",
      },
      {
        title: "Eén feit per kaart",
        text: "Bestaat het antwoord op een kaart uit drie delen, splits het dan. Zo weet je precies welk deel je steeds vergeet.",
      },
      {
        title: "Test jezelf over een paar dagen opnieuw",
        text: "Een quiz direct na het lezen meet wat je vandaag nog weet. Dezelfde quiz drie tot zes dagen later laat zien wat blijft hangen tot het examen.",
      },
    ],
  },
  limits: {
    title: "Grenzen van de gratis tool",
    items: [
      {
        value: "3",
        title: "keer per dag zonder account",
        text: "Log in bij Fluxo voor gratis credits en meer sets.",
      },
      {
        value: "7 dagen",
        title: "bewaren we je tekst",
        text: "Daarna wordt hij verwijderd. Hij wordt verwerkt door een AI-aanbieder en nooit op de site gepubliceerd.",
      },
      {
        value: "AI",
        title: "kan fout zitten",
        text: "Vooral bij getallen en namen. Elke kaart is kort, dus controleren kost maar een paar seconden.",
      },
    ],
  },
  faqTitle: "Veelgestelde vragen over flashcards maken met AI",
  faq: [
    {
      question: "Kan ik hier gratis flashcards maken, en heb ik een account nodig?",
      answer: "Het is gratis en je hebt geen account nodig: zonder account kun je 3 keer per dag een set maken. Met een gratis Fluxo-account kun je vaker en bewaart Fluxo alles wat je maakt.",
    },
    {
      question: "Hoeveel kaarten krijg ik?",
      answer: "Dat hangt af van je notities: een korte alinea geeft 2–4 kaarten, een paar pagina’s tot 15 kaarten of 8 quizvragen. De AI verzint geen feiten die niet in je tekst staan.",
    },
    {
      question: "Werkt het met pdf’s?",
      answer: "Op deze pagina alleen met tekst. De Fluxo-app importeert pdf’s, Word-documenten en foto’s van aantekeningen.",
    },
    {
      question: "Welke talen worden ondersteund?",
      answer: "De kaarten komen in de taal van je notities: Nederlands, Engels, Oekraïens, Spaans, Duits en meer.",
    },
    {
      question: "Welke app of AI kan flashcards maken, en wat is hier anders?",
      answer: "Er zijn meer AI-flashcardmakers. De meeste stoppen bij de kaarten. Fluxo plant elke kaart zo dat hij terugkomt net voordat je hem zou vergeten en herinnert je er alleen aan als er iets te herhalen is.",
    },
    {
      question: "Ziet iemand anders mijn notities?",
      answer: "Nee. Je tekst wordt door AI verwerkt, nooit gepubliceerd en na 7 dagen verwijderd.",
    },
  ],
  relatedTitle: "Lees verder",
  related: [
    {
      kind: "Gratis flashcards",
      title: "Onregelmatige werkwoorden Engels",
      text: "De volledige lijst met vertaling, flashcards en een quiz.",
      go: "Leer de werkwoorden",
      href: localeConfig.nl.englishVerbs,
    },
    {
      kind: "App",
      title: "Fluxo voor iPhone, Android en web",
      text: "Notities, flashcards en gespreide herhaling op één plek.",
      href: "/nl/download/",
      go: "Download Fluxo",
    },
  ],
};
