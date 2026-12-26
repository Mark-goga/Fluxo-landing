import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "sv",
  group: "englishWords",
  deck: "englishWordsSv",
  path: localeConfig.sv.englishWords,
  updated: "2026-12-26",
  subjectName: "Engelska",
  cardKind: "word",
  metaTitle: "Engelska glosor: 200 ord efter tema, flashcards och quiz",
  metaDescription: "200 engelska glosor från A1 till B2 efter tema, med översättning och uttal: tabell, flashcards och ett quiz med 20 frågor. Gratis, utan konto.",
  breadcrumb: "Engelska glosor",
  eyebrow: "Engelska · Gratis flashcards",
  titleHtml: "Engelska glosor: <em>200 ord med flashcards och quiz</em>",
  lead: "Ord från tio vardagliga teman, från A1 till B2, alla med svensk översättning, uttal och nivå. Lär dig dem med flashcards, testa dig med ett quiz och slå upp valfritt ord i tabellen.",
  facts: ["200 ord, 10 teman", "Nivå A1–B2", "Gratis, utan konto"],
  primaryCta: "Gör testet med 20 ord",
  secondaryCta: "Flashcards av dina anteckningar",
  ask: { card: "Vad betyder det?", which: "{x}: vad betyder ordet?", what: "{x}: vad heter det på engelska?" },
  table: {
    title: "Engelska ord efter tema med översättning",
    text: "Varje tema börjar med de lätta orden (A1) och slutar med de svårare. Sista kolumnen visar det brittiska uttalet och nivån. Skriv en nivå, till exempel B1, i sökrutan så ser du bara de orden.",
    columns: ["Engelska", "Svenska", "Uttal och nivå"],
    searchLabel: "Sök ett ord",
    searchPlaceholder: "Skriv ett ord eller en nivå: kitchen, B1…",
    searchEmpty: "Inget ord matchar ”{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Glosförhör på engelska: quiz",
    text: "20 nya frågor varje gång, åt båda hållen: från engelska och till engelska. De felaktiga alternativen kommer från samma tema, så det hjälper inte att gissa.",
    quizTitle: "Quiz · engelska glosor",
  },
  save: {
    eyebrow: "Din egen gloslista funkar också",
    title: "Orden du alltid glömmer <em>kommer tillbaka oftare</em>",
    text: "Klistra in gloslistan till det kapitel du håller på med och få ett quiz och flashcards på en halv minut. Spara dem i Fluxo, som påminner dig om att repetera precis innan du skulle glömma.",
    cta: "Skapa flashcards av mina anteckningar",
  },
  tips: {
    title: "Så lär du dig engelska glosor så att de sitter",
    text: "Fyra vanor som funkar både med och utan Fluxo.",
    items: [
      {
        title: "Ta ett tema i taget",
        text: "Tjugo ord om köket eller flygplatsen hänger ihop bättre än tjugo slumpvisa. Välj ett tema ovanför kortet och håll dig till det i en dag eller två.",
      },
      {
        title: "Öva från svenska till engelska",
        text: "Att känna igen ett ord är den lätta halvan. Titta på översättningen och säg det engelska ordet innan du kontrollerar: det är den riktningen du behöver när du pratar och skriver.",
      },
      {
        title: "Säg ordet högt",
        text: "Ord som cupboard, knife och island uttalas inte som de stavas. Säg dem en gång med uttalet framför dig, så lär du dig dem inte fel.",
      },
      {
        title: "Kom tillbaka efter några dagar",
        text: "Ett quiz direkt efter att du har läst testar korttidsminnet. Samma quiz tre till sex dagar senare visar vilka ord du verkligen kan.",
      },
    ],
  },
  faqTitle: "Frågor om engelska glosor",
  faq: [
    {
      question: "Hur många engelska ord hör till A1, A2, B1 och B2?",
      answer: "Det finns ingen enda officiell lista. CEFR-J Vocabulary Profile, som den här sidan använder, placerar ungefär 1 160 ord på A1, 1 410 på A2, 2 450 på B1 och 2 780 på B2. De 200 orden här är ett urval från tio vardagliga teman, inte hela listan.",
    },
    {
      question: "Var kommer nivåerna, översättningarna och uttalet ifrån?",
      answer: "Nivån är den som ordet har i CEFR-J Vocabulary Profile från Tokyo University of Foreign Studies. Varje översättning är belagd i engelska Wiktionary: den står bland översättningarna av det engelska ordet, eller så förklaras den med det engelska ordet i sin egen artikel. Uttalet kommer från samma källa och skrivs på ett och samma sätt i hela tabellen.",
    },
    {
      question: "Hur läser jag uttalet?",
      answer: "Det är det internationella fonetiska alfabetet för brittisk engelska. Tecknet ˈ står före den betonade stavelsen, ː gör en vokal lång och ett ljud inom parentes kan utelämnas: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Kan jag plugga utan att skapa konto?",
      answer: "Ja. Flashcards, quiz och tabell fungerar direkt i webbläsaren, utan konto och utan begränsningar. Du loggar bara in för att spara kortleken i Fluxo.",
    },
  ],
  relatedTitle: "Plugga vidare",
  related: [
    {
      kind: "Gratis flashcards",
      title: "Oregelbundna verb på engelska",
      text: "102 verb med tre former och översättning, flashcards och quiz.",
      go: "Öppna verben",
      target: "englishVerbs",
    },
    {
      kind: "Gratis verktyg",
      title: "Flashcards av dina anteckningar",
      text: "Klistra in en text och få flashcards eller ett quiz med AI.",
      go: "Öppna verktyget",
      target: "generator",
    },
    {
      kind: "App",
      title: "Fluxo i mobilen",
      text: "Dina kortlekar med spridd repetition och påminnelser, på iPhone och Android.",
      go: "Ladda ner",
      target: "download",
    },
  ],
};
