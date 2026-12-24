import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "nb",
  routePath: localeConfig.nb.generator,
  metaTitle: "Lag flashcards gratis – flashcards maker med AI",
  metaDescription: "Lage flashcards gratis? Lim inn notatene dine og få flashcards eller en quiz med forklaringer, rett i nettleseren. Uten konto. Repeter videre i Fluxo.",
  breadcrumbs: [
    { label: "Fluxo", href: "/nb/" },
    { label: "Lag flashcards" },
  ],
  eyebrow: "Gratis verktøy · KI",
  titleHtml: "Lag flashcards av notatene dine: <em>gratis med KI</em>",
  lead: "Lim inn forelesningsnotater, et kapittel fra læreboka eller ditt eget sammendrag, og få flashcards eller en quiz du kan øve med på nettet. Du trenger ingen konto, og Fluxo kan hente fram kortene igjen før du rekker å glemme dem.",
  facts: ["Uten konto", "Alle språk", "Flashcards eller quiz"],
  tool: {
    page: "nb/lag-flashcards",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotosyntese\nFotosyntesen omdanner lysenergi til kjemisk energi som lagres i glukose. Den foregår i kloroplastene, hovedsakelig i mesofyllcellene i bladet.\n\nLysreaksjonene skjer i tylakoidmembranene. Klorofyll fanger opp lys, vann spaltes, og oksygengass frigjøres som et biprodukt. Disse reaksjonene danner ATP og NADPH.\n\nCalvinsyklusen går i stroma. Den bruker ATP og NADPH til å binde karbondioksid og bygge opp sukker. Enzymet rubisko katalyserer det første trinnet i karbonfikseringen.\n\nSamlet reaksjon: 6CO2 + 6H2O + lysenergi → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Hvor skjer lysreaksjonene?",
            options: ["I stroma", "I tylakoidmembranene", "I mitokondriene", "I celleveggen"],
            correct: [1],
            explanation: "I tylakoidmembranene. Det er calvinsyklusen som går i stroma.",
          },
          {
            type: "single",
            question: "Hva er kilden til oksygenet som frigjøres i fotosyntesen?",
            options: ["Karbondioksid", "Glukose", "Vann", "Rubisko"],
            correct: [2],
            explanation: "Vann spaltes i lysreaksjonene, og oksygengass frigjøres som et biprodukt.",
          },
          {
            type: "multiple",
            question: "Hvilke molekyler frakter energi fra lysreaksjonene til calvinsyklusen? Velg alle som passer.",
            options: ["ATP", "NADPH", "Glukose", "Oksygengass"],
            correct: [0, 1],
            explanation: "ATP og NADPH. Glukose bygges av sukkeret som calvinsyklusen danner, og oksygengass er et biprodukt.",
          },
          {
            type: "trueFalse",
            question: "Rubisko katalyserer det første trinnet i karbonfikseringen.",
            options: ["Sant", "Usant"],
            correct: [0],
            explanation: "Sant: Rubisko binder karbondioksid i starten av calvinsyklusen.",
          },
        ],
      },
      flashcards: {
        cards: [
          { front: "Hva omdanner fotosyntesen lysenergi til?", back: "Kjemisk energi som lagres i glukose" },
          {
            front: "Hvor foregår fotosyntesen?",
            back: "I kloroplastene, hovedsakelig i mesofyllcellene i bladet",
          },
          { front: "Hvor skjer lysreaksjonene?", back: "I tylakoidmembranene" },
          { front: "Hva er kilden til oksygenet som frigjøres?", back: "Vann som spaltes i lysreaksjonene" },
          { front: "Hva dannes i lysreaksjonene?", back: "ATP og NADPH" },
          {
            front: "Hvor går calvinsyklusen, og hva skjer der?",
            back: "I stroma; karbondioksid bindes og blir til sukker ved hjelp av ATP og NADPH",
          },
          { front: "Rubisko", back: "Enzymet som katalyserer det første trinnet i karbonfikseringen" },
        ],
      },
    },
    copy: {
      notesLabel: "Notatene dine",
      placeholder: "Lim inn notatene dine her: et avsnitt fra læreboka, en forelesning eller ditt eget sammendrag. Det blir best med ett emne om gangen.",
      pasteExample: "Lim inn et eksempel",
      clear: "Tøm",
      counter: "tegn",
      numberLocale: "nb-NO",
      modeLabel: "Lag",
      modeQuiz: "Quiz",
      modeCards: "Flashcards",
      privacy: "Teksten din behandles av KI og slettes etter 7 dager. Ingen andre får se den.",
      tabQuiz: "Quiz",
      tabCards: "Flashcards",
      quizTitle: "Quiz fra notatene dine",
      emptyQuiz: "Ingen quiz fra disse notatene ennå.",
      emptyCards: "Ingen flashcards fra disse notatene ennå.",
      makeQuiz: "Lag en quiz også",
      makeCards: "Lag flashcards også",
      aiWarning: "KI kan ta feil av tall og navn. Sjekk kortene mot læreboka før prøven.",
      saveCta: "Lagre og repeter i Fluxo",
      saveNote: "Fluxo lagrer notatene sammen med kortene og quizen, og henter dem fram igjen akkurat når du begynner å glemme.",
      regenerate: "Bruk andre notater",
      cardLabels: {
        flip: "Snu kortet",
        forgot: "Ikke ennå",
        remember: "Kan det",
        of: "av",
        done: "Du kunne alle kortene i denne runden. En runde til, så sitter de lenger.",
        restart: "En runde til",
      },
      runtime: {
        submit: { quiz: "Lag quiz", flashcards: "Lag flashcards" },
        generating: "Lager … 10–20 sekunder",
        sample: "Eksempel · slik blir det",
        ready: "Klart · fra notatene dine",
        cardHint: "Trykk for å se svaret",
        quota: "Uten konto: {limit} genereringer per dag.",
        quotaLeft: "{left} igjen.",
        quotaEmpty: "Dagens gratis genereringer er brukt opp. I Fluxo får du gratis kreditter til flere.",
        tooShortHint: "Skriv noen setninger til – én linje er ikke nok til flashcards.",
        signInCta: "Logg inn i Fluxo",
        failures: {
          tooShort: "Notatene er for korte. Legg til noen setninger med fakta, begreper eller årstall.",
          tooLong: "Notatene er for lange til én omgang. Del dem opp i deler på opptil 6 000 tegn.",
          limit: "Uten konto får du 3 genereringer per dag, og dagens er brukt opp. Logg inn i Fluxo for å fortsette med gratis kreditter.",
          busy: "Gratisverktøyet har mye å gjøre i dag. Prøv i morgen, eller logg inn i Fluxo, der denne grensen ikke gjelder.",
          unavailable: "KI-en svarer ikke akkurat nå. Prøv igjen om et minutt – dette forsøket ble ikke talt med.",
          off: "Verktøyet er slått av for øyeblikket. Prøv igjen senere.",
          captcha: "Vi kunne ikke bekrefte at du ikke er en bot. Last inn siden på nytt og prøv igjen.",
          network: "Får ikke kontakt med serveren. Sjekk tilkoblingen og prøv igjen.",
          generic: "Noe gikk galt. Prøv igjen.",
        },
        quizLabels: {
          question: "Spørsmål",
          of: "av",
          next: "Neste spørsmål",
          check: "Sjekk",
          finish: "Se resultatet",
          right: "Riktig.",
          wrong: "Ikke helt.",
          score: "Riktige",
          multiple: "Flere svar er riktige",
          result: "{ok} av {all} riktige",
          again: "Ta quizen på nytt",
          mistakesAgain: "Øv på feilene",
          mistakesTitle: "Verdt en ny titt",
          perfect: "Ingen feil. Ta quizen på nytt om noen dager – da ser du hva som sitter.",
        },
      },
    },
  },
  save: {
    eyebrow: "Ta vare på det du har laget",
    title: "De fleste flashcard-verktøy stopper her. <em>Fluxo fortsetter.</em>",
    text: "Lagre settet, så havner det i Fluxo ved siden av notatene det kommer fra. Hvert kort kommer tilbake etter sin egen plan – før hvis du bommet, senere hvis du kunne det – og bare på de dagene du velger.",
    cta: "Lag flashcards",
    fineprint: "Gratis. Logg inn med Google, Apple eller e-post – ingenting må lages to ganger, og ingenting går tapt.",
    curve: {
      labels: ["i dag", "+2 dager", "+6 dager", "+2 uker", "+1 mnd"],
      withLabel: "med repetisjon i Fluxo",
      withoutLabel: "lest én gang",
      ariaLabel: "Glemselskurve: Etter én gjennomlesing sitter nesten ingenting igjen etter to uker. Med repetisjon i Fluxo er du tilbake på 100 % hver gang, og det blekner saktere.",
    },
  },
  steps: {
    title: "Slik lager du egne flashcards av notatene dine",
    items: [
      {
        title: "Lim inn notatene",
        text: "Et avsnitt eller noen sider: forelesningsnotater, et kapittel fra læreboka eller ditt eget sammendrag. Opptil 6 000 tegn om gangen.",
      },
      {
        title: "Få flashcards eller en quiz",
        text: "På 10–20 sekunder: ett faktum per kort, eller spørsmål med forklaringer hentet fra din egen tekst.",
      },
      {
        title: "Fluxo henter dem fram igjen",
        text: "Lagre settet, så kommer hvert kort tilbake etter en plan til det sitter for godt – lenge etter prøven i morgen.",
      },
    ],
  },
  tips: {
    title: "Slik får du bedre flashcards",
    text: "Et kort blir aldri bedre enn notatene bak det. Rådene virker uansett hvilket flashcard-verktøy du bruker.",
    items: [
      {
        title: "Ett emne per innliming",
        text: "Notater om én prosess gir presise kort. Tre kapitler på en gang gir vage kort.",
      },
      {
        title: "Behold begrepene og tallene",
        text: "Navn, definisjoner, årstall og formler blir de beste kortene. Ikke stryk dem for å spare plass.",
      },
      {
        title: "Skriv hele setninger",
        text: "Det er vanskeligere å lage et godt kort av «Calvinsyklus → stroma» enn av «Calvinsyklusen går i stroma.»",
      },
      {
        title: "Ett faktum per kort",
        text: "Har svaret tre deler, bør du dele opp kortet. Da vet du nøyaktig hvilken del du stadig glemmer.",
      },
      {
        title: "Test deg selv igjen etter noen dager",
        text: "En quiz rett etter lesingen viser hva du husker i dag. Den samme quizen tre til seks dager senere viser hva som sitter til eksamen.",
      },
    ],
  },
  limits: {
    title: "Begrensninger i gratisverktøyet",
    items: [
      {
        value: "3",
        title: "genereringer per dag uten konto",
        text: "Logg inn i Fluxo for å få gratis kreditter og flere genereringer.",
      },
      {
        value: "7 dager",
        title: "lagrer vi teksten din",
        text: "Deretter slettes den. Den behandles av en KI-leverandør og publiseres aldri på nettstedet.",
      },
      {
        value: "KI",
        title: "kan ta feil",
        text: "Særlig med tall og navn. Hvert kort har lite tekst, så det tar bare noen sekunder å sjekke det.",
      },
    ],
  },
  faqTitle: "Spørsmål og svar om å lage flashcards med KI",
  faq: [
    {
      question: "Er det gratis å lage flashcards, og må jeg ha konto?",
      answer: "Det er gratis, og du trenger ingen konto: Uten konto får du 3 genereringer per dag. Med en gratis Fluxo-konto får du flere, og alt du lager, blir lagret.",
    },
    {
      question: "Hvor mange kort får jeg?",
      answer: "Det kommer an på notatene dine: Et kort avsnitt gir 2–4 kort, noen sider opptil 15 kort eller 8 quizspørsmål. KI-en dikter ikke opp fakta som ikke står i teksten din.",
    },
    {
      question: "Virker det med PDF-filer?",
      answer: "På denne siden kan du bare bruke tekst. Fluxo-appen importerer PDF-filer, Word-dokumenter og bilder av notater.",
    },
    {
      question: "Hvilke språk støttes?",
      answer: "Kortene kommer på samme språk som notatene dine – norsk, engelsk, spansk, tysk og flere.",
    },
    {
      question: "Hva skiller dette fra andre flashcard-verktøy med KI?",
      answer: "De fleste stopper ved kortene. Fluxo planlegger hvert kort slik at det kommer tilbake rett før du ville glemt det, og minner deg på det bare når det er noe å repetere.",
    },
    {
      question: "Kan noen se notatene mine?",
      answer: "Nei. Teksten din behandles av KI, publiseres aldri og slettes etter 7 dager.",
    },
  ],
  relatedTitle: "Les videre",
  related: [
    {
      kind: "Gratis flashcards",
      title: "Uregelrette verb på engelsk",
      text: "Hele listen med oversettelse, flashcards og quiz.",
      go: "Lær verbene",
      href: localeConfig.nb.englishVerbs,
    },
    {
      kind: "App",
      title: "Fluxo for iPhone, Android og nett",
      text: "Notater, flashcards og spredt repetisjon på ett sted.",
      href: "/nb/download/",
      go: "Hent Fluxo",
    },
  ],
};
