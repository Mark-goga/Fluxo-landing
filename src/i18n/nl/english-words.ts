import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "nl",
  group: "englishWords",
  deck: "englishWordsNl",
  path: localeConfig.nl.englishWords,
  updated: "2026-12-26",
  subjectName: "Engels",
  cardKind: "word",
  metaTitle: "Engelse woordjes leren: 200 woorden met flashcards en quiz",
  metaDescription: "200 Engelse woordjes van A1 tot B2 per onderwerp, met vertaling en uitspraak: lijst, flashcards en een quiz van 20 vragen. Gratis, zonder account.",
  breadcrumb: "Engelse woordjes",
  eyebrow: "Engels · Gratis flashcards",
  titleHtml: "Engelse woordjes leren: <em>200 woorden met flashcards en quiz</em>",
  lead: "Woorden uit tien alledaagse onderwerpen, van A1 tot B2, elk met vertaling, uitspraak en niveau. Leer ze met flashcards, test jezelf met een quiz en zoek elk woord op in de lijst.",
  facts: ["200 woorden, 10 onderwerpen", "Niveaus A1–B2", "Gratis, zonder account"],
  primaryCta: "Start de quiz met 20 woordjes",
  secondaryCta: "Flashcards van je eigen notities",
  ask: {
    card: "Wat betekent dit?",
    which: "{x}: wat betekent dit woord?",
    what: "{x}: hoe zeg je dat in het Engels?",
  },
  table: {
    title: "Engelse woorden per onderwerp met vertaling",
    text: "Elk onderwerp begint met de makkelijke woorden (A1) en eindigt met de moeilijkere. In de laatste kolom staan de Britse uitspraak en het niveau. Typ een niveau, bijvoorbeeld B1, in het zoekveld om alleen die woorden te zien.",
    columns: ["Engels", "Vertaling", "Uitspraak en niveau"],
    searchLabel: "Zoek een woord",
    searchPlaceholder: "Typ een woord of niveau: kitchen, B1…",
    searchEmpty: "Geen woord past bij “{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Engelse woordjes oefenen: quiz",
    text: "Elke keer een nieuwe set van 20 vragen, in twee richtingen: vanuit het Engels en naar het Engels. De foute antwoorden komen uit hetzelfde onderwerp, dus gokken helpt niet.",
    quizTitle: "Quiz · Engelse woordjes",
  },
  save: {
    eyebrow: "Ook met je eigen woordenlijst",
    title: "Woordjes die je steeds vergeet <em>komen vaker terug</em>",
    text: "Plak de woordenlijst van het hoofdstuk waar je nu mee bezig bent en krijg binnen een halve minuut een quiz en flashcards. Bewaar ze in Fluxo: dat herinnert je aan het herhalen, net voordat je iets vergeet.",
    cta: "Maak flashcards van mijn notities",
  },
  tips: {
    title: "Engelse woordjes leren die blijven hangen",
    text: "Vier gewoontes die werken, met of zonder Fluxo.",
    items: [
      {
        title: "Neem één onderwerp per keer",
        text: "Twintig woorden over de keuken of het vliegveld onthoud je beter dan twintig willekeurige woorden, omdat ze bij elkaar horen. Kies boven de kaart een onderwerp en blijf er een dag of twee bij.",
      },
      {
        title: "Oefen van Nederlands naar Engels",
        text: "Een woord herkennen is de makkelijke helft. Kijk naar de vertaling en zeg het Engelse woord voordat je controleert: die richting heb je nodig als je spreekt en schrijft.",
      },
      {
        title: "Zeg het woord hardop",
        text: "Woorden als cupboard, knife of island klinken anders dan je ze schrijft. Zeg ze één keer met de uitspraak erbij, dan leer je ze niet verkeerd aan.",
      },
      {
        title: "Herhaal na een paar dagen",
        text: "Een quiz direct na het lezen test je kortetermijngeheugen. Dezelfde quiz drie tot zes dagen later laat zien welke woorden je echt kent.",
      },
    ],
  },
  faqTitle: "Vragen over Engelse woordjes",
  faq: [
    {
      question: "Hoeveel Engelse woorden horen bij A1, A2, B1 en B2?",
      answer: "Er is niet één officiële lijst. Het CEFR-J Vocabulary Profile, dat deze pagina gebruikt, plaatst ongeveer 1.160 woorden op A1, 1.410 op A2, 2.450 op B1 en 2.780 op B2. De 200 woorden hier zijn een selectie uit tien alledaagse onderwerpen, niet de hele lijst.",
    },
    {
      question: "Waar komen de niveaus, vertalingen en uitspraak vandaan?",
      answer: "Het niveau is het niveau dat het CEFR-J Vocabulary Profile van de Tokyo University of Foreign Studies aan het woord geeft. Elke vertaling is gecontroleerd met de Engelstalige Wiktionary: het Nederlandse woord staat daar tussen de vertalingen van het Engelse woord, of de eigen pagina van het Nederlandse woord verklaart het met dat Engelse woord. De uitspraak komt uit dezelfde bron en is voor de hele lijst in dezelfde notatie geschreven.",
    },
    {
      question: "Hoe lees ik de uitspraak?",
      answer: "Het is het internationaal fonetisch alfabet voor Brits Engels. Het teken ˈ staat voor de beklemtoonde lettergreep, ː maakt een klinker lang en een klank tussen haakjes mag je weglaten: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Kan ik oefenen zonder account?",
      answer: "Ja. De flashcards, de quiz en de lijst werken in je browser, zonder account en zonder beperkingen. Inloggen hoeft alleen om het deck in Fluxo op te slaan.",
    },
  ],
  relatedTitle: "Verder leren",
  related: [
    {
      kind: "Gratis flashcards",
      title: "Onregelmatige werkwoorden Engels",
      text: "102 werkwoorden met hun drie vormen en vertaling, flashcards en een quiz.",
      go: "Open de werkwoorden",
      target: "englishVerbs",
    },
    {
      kind: "Gratis tool",
      title: "Flashcards van je notities",
      text: "Plak een tekst en krijg met AI flashcards of een quiz.",
      go: "Open de tool",
      target: "generator",
    },
    {
      kind: "App",
      title: "Fluxo op je telefoon",
      text: "Je decks met herinneringen voor gespreide herhaling op iPhone en Android.",
      go: "Downloaden",
      target: "download",
    },
  ],
};
