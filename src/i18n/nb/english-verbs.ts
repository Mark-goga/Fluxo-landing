import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = {
  locale: "nb",
  group: "englishVerbs",
  deck: "englishVerbsNb",
  path: localeConfig.nb.englishVerbs,
  subjectName: "Engelsk",
  cardKind: "word",
  metaTitle: "Uregelrette verb på engelsk: liste, flashcards og quiz",
  metaDescription: "Liste over uregelrette verb på engelsk med norsk oversettelse: tabell til utskrift, flashcards og quiz med 20 spørsmål. Gratis, uten konto.",
  breadcrumb: "Uregelrette verb",
  eyebrow: "Engelsk · Gratis flashcards",
  titleHtml: "Engelske uregelrette verb: <em>liste, flashcards og quiz</em>",
  lead: "Over hundre uregelrette verb på engelsk med norsk oversettelse, gruppert etter hvordan formene endrer seg. Pugg dem med flashcards, test deg selv med en quiz og skriv ut tabellen før gloseprøven eller engelskprøven.",
  facts: ["102 verb", "Med norsk oversettelse", "Gratis, uten konto"],
  primaryCta: "Ta quizen med 20 verb",
  secondaryCta: "Flashcards av egne notater",
  ask: {
    card: "Preteritum og perfektum partisipp?",
    which: "{x}: hva er preteritum og perfektum partisipp?",
    what: "{x}: hvilket verb er dette?",
  },
  table: {
    title: "Liste over uregelrette verb på engelsk",
    text: "Bøyning i infinitiv, preteritum og perfektum partisipp, med norsk oversettelse. Der britisk og amerikansk engelsk er forskjellige, står begge formene med skråstrek mellom.",
    columns: ["Infinitiv", "Preteritum — Perfektum partisipp", "Norsk"],
    searchLabel: "Søk etter et verb",
    searchPlaceholder: "Skriv et verb: go, went, gone…",
    searchEmpty: "Ingen verb passer til «{x}».",
    keyStyle: "word",
  },
  test: {
    title: "Quiz om uregelrette verb",
    text: "20 nye spørsmål hver gang: finn formene til et verb, eller verbet bak formene. De gale svarene hentes fra samme gruppe, så det hjelper ikke å gjette.",
    quizTitle: "Quiz · uregelrette verb",
  },
  save: {
    eyebrow: "Din egen gloseliste funker også",
    title: "Verbene du stadig glemmer, <em>kommer oftere tilbake</em>",
    text: "Lim inn en gloseliste fra timen eller læreboka, og få en quiz og flashcards på et halvt minutt. Lagre dem i Fluxo, så får du en påminnelse om å repetere rett før du ville ha glemt dem.",
    cta: "Lag flashcards av notatene mine",
  },
  tips: {
    title: "Hvordan pugge uregelrette verb",
    text: "Fire vaner som virker både med og uten Fluxo.",
    items: [
      {
        title: "Lær dem i grupper, ikke alfabetisk",
        text: "cut — cut — cut, put — put — put: når du ser at formene er like, går ti verb like lett som ett. Tabellen ovenfor er sortert akkurat slik.",
      },
      {
        title: "Si de tre formene høyt",
        text: "begin — began — begun har en egen rytme. Det du sier høyt, sitter bedre enn det du bare leser.",
      },
      {
        title: "Se etter dem i ekte tekster",
        text: "Sanger, serier, artikler: Når du legger merke til en fortidsform, prøv å huske de to andre.",
      },
      {
        title: "Kom tilbake etter noen dager",
        text: "En quiz rett etter at du har lest, tester korttidsminnet. Den samme quizen tre til seks dager senere viser hva som fortsatt sitter på prøven.",
      },
    ],
  },
  faqTitle: "Spørsmål om uregelrette verb på engelsk",
  faq: [
    {
      question: "Hva er uregelrette verb, og hvor mange finnes det på engelsk?",
      answer: "Uregelrette verb er verb som ikke følger det vanlige mønsteret med -ed i preteritum og perfektum partisipp, for eksempel go — went — gone. Engelsk har rundt to hundre av dem, men de fleste er sjeldne. De drøyt hundre i denne listen dekker nesten alle du møter i tekster, oppgaver og prøver på skolen.",
    },
    {
      question: "Hvorfor har noen verb to former?",
      answer: "Britisk og amerikansk engelsk er av og til forskjellige: learnt og learned, dreamt og dreamed. Begge deler er riktig, så tabellen viser begge.",
    },
    {
      question: "Kan jeg øve uten å registrere meg?",
      answer: "Ja. Flashcards, quiz og tabell virker rett i nettleseren, uten konto og uten begrensninger.",
    },
    {
      question: "Hvor kommer formene fra?",
      answer: "De engelske formene kontrolleres mot Wiktionary. Hver norske betydning sjekkes også i engelske Wiktionary: Enten står den blant de norske oversettelsene på siden til det engelske verbet, eller så oppgir siden til det norske ordet dette engelske verbet som betydning. Har et kort flere alternativer, holder det at ett av dem stemmer. Kilden er lenket under tabellen.",
    },
  ],
  relatedTitle: "Lær mer",
  related: [
    {
      kind: "Gratis verktøy",
      title: "Flashcards av notatene dine",
      text: "Lim inn en tekst og få flashcards eller en quiz med KI.",
      go: "Åpne verktøyet",
      target: "generator",
    },
    {
      kind: "App",
      title: "Fluxo på mobilen",
      text: "Kortstokkene dine med spredt repetisjon og påminnelser på iPhone og Android.",
      go: "Last ned",
      target: "download",
    },
  ],
};
