import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = {
  locale: "nl",
  group: "englishVerbs",
  deck: "englishVerbsNl",
  path: localeConfig.nl.englishVerbs,
  subjectName: "Engels",
  cardKind: "word",
  metaTitle: "Onregelmatige werkwoorden Engels: lijst, flashcards en quiz",
  metaDescription: "Onregelmatige werkwoorden Engels met vertaling: lijst van de drie vormen om te printen, flashcards en een quiz van 20 vragen. Gratis, zonder account.",
  breadcrumb: "Onregelmatige werkwoorden",
  eyebrow: "Engels · Gratis flashcards",
  titleHtml: "Onregelmatige werkwoorden Engels: <em>lijst, flashcards en quiz</em>",
  lead: "Ruim honderd onregelmatige werkwoorden met vertaling, gegroepeerd op hoe hun vormen veranderen. Leer ze met flashcards, test jezelf met een quiz en print de lijst.",
  facts: ["102 werkwoorden", "Met vertaling", "Gratis, zonder account"],
  primaryCta: "Start de quiz met 20 werkwoorden",
  secondaryCta: "Flashcards van je eigen notities",
  ask: {
    card: "Past simple en past participle?",
    which: "{x}: wat zijn de past simple en het past participle?",
    what: "{x}: welk werkwoord is dit?",
  },
  table: {
    title: "Onregelmatige werkwoorden Engels: lijst met vertaling",
    text: "Infinitief, verleden tijd (past simple) en voltooid deelwoord (past participle) met de Nederlandse vertaling. Waar Brits en Amerikaans Engels verschillen, staan beide vormen met een schuine streep.",
    columns: ["Infinitief", "Past simple — Past participle", "Vertaling"],
    searchLabel: "Zoek een werkwoord",
    searchPlaceholder: "Typ een werkwoord: go, went, gone…",
    searchEmpty: "Geen werkwoord past bij “{x}”.",
    keyStyle: "word",
  },
  test: {
    title: "Onregelmatige werkwoorden Engels oefenen: quiz",
    text: "Elke keer een nieuwe set van 20 vragen: zoek de vormen bij een werkwoord, of het werkwoord bij de vormen. De foute antwoorden komen uit dezelfde groep, dus gokken helpt niet.",
    quizTitle: "Quiz · onregelmatige werkwoorden",
  },
  save: {
    eyebrow: "Ook met je eigen woordenlijst",
    title: "Werkwoorden die je steeds vergeet, <em>komen vaker terug</em>",
    text: "Plak een woordenlijst uit de les of je boek en krijg binnen een halve minuut een quiz en flashcards. Bewaar ze in Fluxo: dat herinnert je aan het herhalen, net voordat je iets vergeet.",
    cta: "Maak flashcards van mijn notities",
  },
  tips: {
    title: "Onregelmatige werkwoorden Engels leren: vier tips",
    text: "Vier gewoontes die werken, met of zonder Fluxo.",
    items: [
      {
        title: "Leer ze in groepen, niet op alfabet",
        text: "cut — cut — cut, put — put — put: zodra je ziet dat de vormen gelijk blijven, zijn tien werkwoorden zo makkelijk als één. De lijst hierboven is precies zo gesorteerd.",
      },
      {
        title: "Zeg de drie vormen hardop",
        text: "begin — began — begun heeft een eigen ritme. Wat je hardop zegt, blijft beter hangen dan wat je alleen leest.",
      },
      {
        title: "Herken ze in echte teksten",
        text: "Liedjes, series, artikelen, teksten uit je Engelse boek: als je een verleden vorm opmerkt, bedenk dan de twee andere vormen.",
      },
      {
        title: "Herhaal na een paar dagen",
        text: "Een quiz direct na het lezen test alleen je korte termijngeheugen. Dezelfde quiz drie tot zes dagen later laat zien wat blijft hangen tot de toets.",
      },
    ],
  },
  faqTitle: "Vragen over onregelmatige werkwoorden in het Engels",
  faq: [
    {
      question: "Hoeveel onregelmatige werkwoorden zijn er in het Engels?",
      answer: "Ongeveer tweehonderd, maar de meeste komen zelden voor. Welke je moet kennen voor toetsen en examens hangt af van je docent en je boek. De ruim honderd werkwoorden in deze lijst horen tot de meest gebruikte en dekken bijna alles wat je tegenkomt in teksten en oefeningen.",
    },
    {
      question: "Waarom hebben sommige werkwoorden twee vormen?",
      answer: "Brits en Amerikaans Engels verschillen soms: learnt en learned, dreamt en dreamed. Allebei is goed, daarom staan in de lijst beide vormen.",
    },
    {
      question: "Kan ik oefenen zonder account?",
      answer: "Ja. De flashcards, de quiz en de lijst werken in je browser, zonder account en zonder beperkingen.",
    },
    {
      question: "Waar komen de vormen en vertalingen vandaan?",
      answer: "Elke vorm en elke Nederlandse betekenis is gecontroleerd aan de hand van Wiktionary voordat de kaart is gepubliceerd: de betekenis moet staan tussen de Nederlandse vertalingen op de Engelse Wiktionary-pagina van het werkwoord. De bron staat als link onder de lijst.",
    },
  ],
  relatedTitle: "Verder leren",
  related: [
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
