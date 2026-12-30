import type { GeneratorPageContent } from "@site/components/tools/GeneratorPage.astro";
import { localeConfig } from "@site/config/locales";

export const generator: GeneratorPageContent = {
  locale: "sv",
  routePath: localeConfig.sv.generator,
  metaTitle: "Skapa flashcards gratis med AI från dina anteckningar",
  metaDescription: "Skapa flashcards gratis med AI: klistra in dina anteckningar och få flashcards eller ett quiz med förklaringar. Inget konto. Repetera sedan i Fluxo.",
  breadcrumbs: [
    { label: "Fluxo", href: "/sv/" },
    { label: "Skapa flashcards" },
  ],
  eyebrow: "Gratis verktyg · AI",
  titleHtml: "Skapa flashcards från dina anteckningar: <em>gratis med AI</em>",
  lead: "Klistra in föreläsningsanteckningar, ett kapitel ur läroboken eller din egen sammanfattning och få flashcards eller ett quiz att plugga med direkt här. Du behöver inget konto, och Fluxo kan ta fram korten igen innan du hinner glömma dem.",
  facts: ["Inget konto", "Alla språk", "Flashcards eller quiz"],
  tool: {
    page: "sv/skapa-flashcards",
    defaultKind: "flashcards",
    letters: ["A", "B", "C", "D", "E"],
    sample: {
      text: "Fotosyntes\nFotosyntesen omvandlar ljusenergi till kemisk energi som lagras i glukos. Den sker i kloroplasterna, framför allt i bladets mesofyllceller.\n\nLjusreaktionerna sker i tylakoidmembranen. Klorofyllet fångar upp ljus, vatten spjälkas och syrgas frigörs som en biprodukt. I de här reaktionerna bildas ATP och NADPH.\n\nCalvincykeln sker i stroma. Den använder ATP och NADPH för att fixera koldioxid och bygga upp socker. Enzymet RuBisCO katalyserar det första steget i koldioxidfixeringen.\n\nSummaformel: 6CO2 + 6H2O + ljusenergi → C6H12O6 + 6O2.",
      quiz: {
        questions: [
          {
            type: "single",
            question: "Var sker ljusreaktionerna?",
            options: ["I stroma", "I tylakoidmembranen", "I mitokondrierna", "I cellväggen"],
            correct: [1],
            explanation: "I tylakoidmembranen. Det är Calvincykeln som sker i stroma.",
          },
          {
            type: "single",
            question: "Varifrån kommer syrgasen som frigörs vid fotosyntesen?",
            options: ["Från koldioxiden", "Från glukosen", "Från vattnet", "Från RuBisCO"],
            correct: [2],
            explanation: "Vatten spjälkas i ljusreaktionerna och syrgas frigörs som en biprodukt.",
          },
          {
            type: "multiple",
            question: "Vilka molekyler för med sig energi från ljusreaktionerna till Calvincykeln? Välj alla som stämmer.",
            options: ["ATP", "NADPH", "Glukos", "Syrgas"],
            correct: [0, 1],
            explanation: "ATP och NADPH. Glukos byggs av det socker som Calvincykeln bildar, och syrgas är en biprodukt.",
          },
          {
            type: "trueFalse",
            question: "RuBisCO katalyserar det första steget i koldioxidfixeringen.",
            options: ["Sant", "Falskt"],
            correct: [0],
            explanation: "Sant: RuBisCO fixerar koldioxid i början av Calvincykeln.",
          },
        ],
      },
      flashcards: {
        cards: [
          { front: "Vad omvandlar fotosyntesen ljusenergi till?", back: "Kemisk energi som lagras i glukos" },
          {
            front: "Var sker fotosyntesen?",
            back: "I kloroplasterna, framför allt i bladets mesofyllceller",
          },
          { front: "Var sker ljusreaktionerna?", back: "I tylakoidmembranen" },
          {
            front: "Varifrån kommer syrgasen som frigörs?",
            back: "Från vatten som spjälkas i ljusreaktionerna",
          },
          { front: "Vad bildas i ljusreaktionerna?", back: "ATP och NADPH" },
          {
            front: "Var sker Calvincykeln och vad händer där?",
            back: "I stroma; koldioxid fixeras och blir till socker med hjälp av ATP och NADPH",
          },
          { front: "RuBisCO", back: "Enzymet som katalyserar det första steget i koldioxidfixeringen" },
        ],
      },
    },
    copy: {
      notesLabel: "Dina anteckningar",
      clear: "Rensa",
      counter: "tecken",
      numberLocale: "sv-SE",
      modeLabel: "Skapa",
      modeQuiz: "Quiz",
      modeCards: "Flashcards",
      privacy: "Din text bearbetas av AI och raderas efter 7 dagar. Ingen annan får se den.",
      cardLabel: "Kort",
      emptyQuiz: "Inget quiz från de här anteckningarna än.",
      emptyCards: "Inga flashcards från de här anteckningarna än.",
      makeQuiz: "Skapa ett quiz också",
      makeCards: "Skapa flashcards också",
      aiWarning: "AI kan få siffror och namn fel. Jämför korten med läroboken före provet.",
      saveCta: "Spara och repetera i Fluxo",
      saveNote: "Fluxo sparar anteckningarna tillsammans med korten och quizet och tar fram dem igen precis när du börjar glömma.",
      regenerate: "Använd andra anteckningar",
      cardLabels: {
        flip: "Vänd kortet",
        forgot: "Repetera",
        remember: "Kan den",
        of: "av",
        done: "Du kunde alla kort den här omgången. Ett varv till gör att de sitter längre.",
        restart: "Ett varv till",
      },
      runtime: {
        placeholder: {
          quiz: "Klistra in dina anteckningar här: ett stycke ur läroboken, en föreläsning eller din egen sammanfattning. Det blir bäst med ett ämne i taget.",
          flashcards: "Klistra in ord med översättning eller begrepp med betydelse:\nachieve — uppnå\nosmos — vatten rör sig genom ett membran\nEller bara dina anteckningar.",
        },
        submit: { quiz: "Skapa quiz", flashcards: "Skapa flashcards" },
        generating: "Skapar … 10–20 sekunder",
        sample: "Så kommer resultatet att se ut",
        sampleText: "Exemplet är gjort av biologianteckningar om fotosyntes.",
        ready: "Ditt resultat är klart",
        readyText: "Skapat från dina anteckningar.",
        cardHint: "Tryck för att se svaret",
        used: "{used}/{limit} använda",
        quota: "Utan konto: {limit} genereringar per dag.",
        quotaLeft: "{left} kvar.",
        quotaEmpty: "Dagens gratis genereringar är slut. I Fluxo får du gratis krediter till fler.",
        tooShortHint: "Skriv några meningar till – en rad räcker inte till flashcards.",
        signInCta: "Logga in i Fluxo",
        failures: {
          tooShort: "Anteckningarna är för korta. Lägg till några meningar med fakta, begrepp eller årtal.",
          tooLong: "Anteckningarna är för långa för en omgång. Dela upp dem i delar på högst 6 000 tecken.",
          limit: "Utan konto får du 3 genereringar per dag, och dagens är slut. Logga in i Fluxo för att fortsätta med gratis krediter.",
          busy: "Gratisverktyget har mycket att göra i dag. Försök i morgon, eller logga in i Fluxo där den här gränsen inte gäller.",
          unavailable: "AI:n svarar inte just nu. Försök igen om en minut – det här försöket räknades inte.",
          off: "Verktyget är avstängt för tillfället. Försök igen senare.",
          captcha: "Vi kunde inte kontrollera att du inte är en bot. Ladda om sidan och försök igen.",
          network: "Det går inte att nå servern. Kontrollera anslutningen och försök igen.",
          generic: "Något gick fel. Försök igen.",
        },
        quizLabels: {
          question: "Fråga",
          of: "av",
          next: "Nästa fråga",
          check: "Kontrollera",
          finish: "Visa resultat",
          right: "Rätt",
          wrong: "Inte riktigt",
          score: "Rätt",
          multiple: "Flera svar är rätt",
          result: "{ok} av {all} rätt",
          again: "Gör om quizet",
          mistakesAgain: "Öva på felen",
          statQuestions: "Frågor",
          statAccuracy: "Träffsäkerhet",
          statTime: "Tid",
          mistakesTitle: "Värt att titta på igen",
          perfect: "Inga fel. Gör om quizet om några dagar – då märker du vad som sitter.",
        },
      },
    },
  },
  save: {
    eyebrow: "Spara det du skapat",
    title: "Lär dig effektivare med <em>Fluxo</em>",
    text: "Samla quiz, flashcards och anteckningar på ett ställe. Fluxo påminner dig när det är dags att repetera, så att kunskapen stannar kvar länge.",
    cta: "Spara i appen",
    fineprint: "Finns på webben, Android och iPhone.",
    curve: {
      labels: ["i dag", "+2 dagar", "+6 dagar", "+2 veckor", "+1 mån"],
      withLabel: "med repetition i Fluxo",
      withoutLabel: "läst en gång",
      ariaLabel: "Minneskurva: efter en enda genomläsning finns nästan ingenting kvar efter två veckor; med repetition i Fluxo är minnet tillbaka på 100 % varje gång och bleknar långsammare.",
    },
  },
  steps: {
    title: "Så gör du flashcards av dina anteckningar",
    items: [
      {
        title: "Klistra in anteckningarna",
        text: "Ett stycke eller några sidor: föreläsningsanteckningar, ett kapitel ur läroboken eller din egen sammanfattning. Högst 6 000 tecken åt gången.",
      },
      {
        title: "Få flashcards eller ett quiz",
        text: "På 10–20 sekunder: ett faktum per kort, eller frågor med förklaringar hämtade ur din egen text.",
      },
      {
        title: "Fluxo tar fram dem igen",
        text: "Spara kortleken, så kommer varje kort tillbaka enligt ett schema tills det sitter för gott – långt efter morgondagens prov.",
      },
    ],
  },
  tips: {
    title: "Så får du bättre flashcards",
    text: "Ett kort blir aldrig bättre än anteckningarna bakom det. Tipsen fungerar med vilket flashcardverktyg som helst.",
    items: [
      {
        title: "Ett ämne per inklistring",
        text: "Anteckningar om en enda process ger skarpa kort. Tre kapitel på en gång ger luddiga.",
      },
      {
        title: "Behåll begreppen och siffrorna",
        text: "Namn, definitioner, årtal och formler blir de bästa korten. Stryk dem inte för att spara plats.",
      },
      {
        title: "Skriv hela meningar",
        text: "Det är svårare att göra ett bra kort av ”Calvincykeln → stroma” än av ”Calvincykeln sker i stroma.”",
      },
      {
        title: "Ett faktum per kort",
        text: "Har svaret tre delar, dela upp kortet. Då vet du exakt vilken del du hela tiden glömmer.",
      },
      {
        title: "Testa dig igen efter några dagar",
        text: "Ett quiz direkt efter läsningen visar vad du minns i dag. Samma quiz tre till sex dagar senare visar vad som sitter kvar till tentan.",
      },
    ],
  },
  limits: {
    title: "Gratisverktygets gränser",
    items: [
      {
        value: "3",
        title: "genereringar per dag utan konto",
        text: "Logga in i Fluxo för gratis krediter och fler genereringar.",
      },
      {
        value: "7 dagar",
        title: "sparar vi din text",
        text: "Sedan raderas den. Den bearbetas av en AI-leverantör och publiceras aldrig på webbplatsen.",
      },
      {
        value: "AI",
        title: "kan ha fel",
        text: "Särskilt med siffror och namn. Det tar bara några sekunder att kontrollera ett kort.",
      },
    ],
  },
  faqTitle: "Vanliga frågor om att skapa flashcards med AI",
  faq: [
    {
      question: "Är det gratis att skapa flashcards, och måste jag ha ett konto?",
      answer: "Det är gratis och du behöver inget konto: utan konto får du 3 genereringar per dag. Med ett gratis Fluxo-konto får du fler, och allt du skapar sparas.",
    },
    {
      question: "Hur många kort får jag?",
      answer: "Det beror på dina anteckningar: ett kort stycke ger 2–4 kort, några sidor upp till 15 kort eller 8 quizfrågor. AI:n hittar inte på fakta som inte står i din text.",
    },
    {
      question: "Fungerar det med PDF-filer?",
      answer: "På den här sidan går det bara med text. Fluxo-appen importerar PDF-filer, Word-dokument och foton av anteckningar.",
    },
    {
      question: "Vilka språk fungerar det på?",
      answer: "Korten skrivs på samma språk som dina anteckningar – svenska, engelska, spanska, tyska och fler.",
    },
    {
      question: "Hur skiljer sig det här från andra AI-verktyg för flashcards?",
      answer: "De flesta stannar vid korten. Fluxo schemalägger varje kort så att det kommer tillbaka precis innan du skulle glömma det, och påminner dig bara när det finns något att repetera.",
    },
    {
      question: "Kan någon se mina anteckningar?",
      answer: "Nej. Din text bearbetas av AI, publiceras aldrig och raderas efter 7 dagar.",
    },
  ],
  relatedTitle: "Läs vidare",
  related: [
    {
      kind: "Gratis flashcards",
      title: "Oregelbundna verb på engelska",
      text: "Lista med 102 verb och översättning, flashcards och quiz.",
      go: "Plugga verben",
      href: localeConfig.sv.englishVerbs,
    },
    {
      kind: "App",
      title: "Fluxo för iPhone, Android och webben",
      text: "Anteckningar, flashcards och spridd repetition på ett ställe.",
      href: "/sv/download/",
      go: "Skaffa Fluxo",
    },
  ],
};
