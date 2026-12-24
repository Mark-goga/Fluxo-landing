import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = {
  locale: "sv",
  group: "englishVerbs",
  deck: "englishVerbsSv",
  path: localeConfig.sv.englishVerbs,
  subjectName: "Engelska",
  cardKind: "word",
  metaTitle: "Oregelbundna verb på engelska: lista, flashcards och quiz",
  metaDescription: "Lista över oregelbundna verb på engelska med svensk översättning: tabell att skriva ut, flashcards och test med 20 frågor. Gratis, utan konto.",
  breadcrumb: "Oregelbundna verb",
  eyebrow: "Engelska · Gratis flashcards",
  titleHtml: "Oregelbundna verb på engelska: <em>lista, flashcards och quiz</em>",
  lead: "Över hundra oregelbundna verb på engelska med svensk översättning, grupperade efter hur formerna ändras. Öva med flashcards, testa dig med ett quiz och skriv ut tabellen inför glosförhöret eller provet.",
  facts: ["102 verb", "Med svensk översättning", "Gratis, utan konto"],
  primaryCta: "Gör testet med 20 verb",
  secondaryCta: "Flashcards av dina anteckningar",
  ask: {
    card: "Preteritum och perfekt particip?",
    which: "{x}: vad heter verbet i preteritum och perfekt particip?",
    what: "{x}: vilket verb är det?",
  },
  table: {
    title: "Oregelbundna verb på engelska: lista och tabell",
    text: "Infinitiv (grundform), preteritum (imperfekt) och perfekt particip med svensk översättning. När brittisk och amerikansk engelska skiljer sig åt står båda formerna, med snedstreck mellan.",
    columns: ["Infinitiv", "Preteritum — Perfekt particip", "Svenska"],
    searchLabel: "Sök ett verb",
    searchPlaceholder: "Skriv ett verb: go, went, gone…",
    searchEmpty: "Inget verb matchar ”{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Öva på oregelbundna verb: test",
    text: "20 nya frågor varje gång: ta fram formerna av ett verb, eller verbet bakom formerna. De felaktiga alternativen kommer från samma grupp, så det hjälper inte att gissa.",
    quizTitle: "Quiz · oregelbundna verb",
  },
  save: {
    eyebrow: "Din egen gloslista funkar också",
    title: "Verben du alltid glömmer <em>kommer tillbaka oftare</em>",
    text: "Klistra in en ordlista från lektionen eller läroboken och få ett quiz och flashcards på en halv minut. Spara dem i Fluxo, som påminner dig om att repetera precis innan du skulle glömma.",
    cta: "Skapa flashcards av mina anteckningar",
  },
  tips: {
    title: "Så lär du dig oregelbundna verb",
    text: "Fyra vanor som funkar både med och utan Fluxo.",
    items: [
      {
        title: "Lär dig dem i grupper, inte i bokstavsordning",
        text: "cut — cut — cut, put — put — put: när du ser att formerna är likadana går tio verb lika lätt som ett. Tabellen ovan är sorterad precis så.",
      },
      {
        title: "Säg de tre formerna högt",
        text: "begin — began — begun har en rytm. Det du säger högt fastnar bättre än det du bara läser.",
      },
      {
        title: "Leta efter dem i riktiga texter",
        text: "Låtar, serier, artiklar: när du ser en form i förfluten tid, försök komma på de andra två.",
      },
      {
        title: "Kom tillbaka efter några dagar",
        text: "Ett quiz direkt efter att du har läst testar korttidsminnet. Samma quiz tre till sex dagar senare visar vad som sitter kvar till provet.",
      },
    ],
  },
  faqTitle: "Frågor om oregelbundna verb på engelska",
  faq: [
    {
      question: "Hur många oregelbundna verb finns det i engelskan?",
      answer: "Ungefär tvåhundra, men de flesta är ovanliga. De drygt hundra i den här listan täcker nästan alla oregelbundna verb du möter i texter, övningar och prov i skolan.",
    },
    {
      question: "Varför har vissa verb två former?",
      answer: "Brittisk och amerikansk engelska skiljer sig ibland åt: learnt och learned, dreamt och dreamed. Båda är rätt, så tabellen visar båda.",
    },
    {
      question: "Kan jag öva utan att skapa konto?",
      answer: "Ja. Flashcards, quiz och tabell fungerar direkt i webbläsaren, utan konto och utan begränsningar.",
    },
    {
      question: "Var kommer formerna ifrån?",
      answer: "De engelska formerna kontrolleras mot Wiktionary. Varje svensk betydelse kontrolleras dessutom mot de svenska översättningarna på verbets sida i engelska Wiktionary; har ett kort flera alternativ räcker det att ett av dem finns där. Källan är länkad under tabellen.",
    },
  ],
  relatedTitle: "Plugga vidare",
  related: [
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
