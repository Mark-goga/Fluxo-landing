import type { AnswerCopy } from "@kit/lib/pages/answer-page";
import { boostDollarFirst as boost } from "@site/config/pricing";

export const notesApp: AnswerCopy = {
  metaTitle: "Notes App With Flashcards and Spaced Repetition",
  metaDescription:
    "Fluxo is a notes app with flashcards and spaced repetition: AI turns a note into cards or a quiz, and the app reminds you to review it before you forget.",
  eyebrow: "Fluxo for students",
  title: "A notes app with flashcards and spaced repetition",
  answer:
    "Fluxo keeps your study notes and your reviews in one app. You write or import a note, the AI turns it into flashcards, a quiz or a short summary, and spaced repetition brings the note back when you start forgetting it. It is free on iPhone, Android and in the browser.",
  updatedLabel: "Updated",
  updated: "2026-12-22",
  breadcrumb: "Notes app with flashcards",
  facts: {
    title: "What Fluxo does, in short",
    rows: [
      ["Notes", "An editor with folders, a separate space for each subject and full-text search"],
      ["Flashcards", "Made by AI from your note, or written by you, with photos if you need them"],
      ["Quizzes", "Questions from the same note, with an explanation for each answer"],
      ["Spaced repetition", "Notes you know well come back rarely, the ones you forget come back sooner"],
      ["Import", "PDF, Word, Excel, Markdown and HTML, up to 10 MB a file"],
      ["Offline", "Notes, cards and reviews work offline and sync later. Fluxo AI needs the internet"],
      ["Platforms", "iPhone, iPad, Android and the web; 11 languages"],
      ["Free plan", "3 spaces, 300 notes, 50 photos and files, 400 AI credits a month"],
      ["Fluxo Boost", `${boost.monthly} a month or ${boost.yearly} a year: no limit on spaces and notes, 10,000 AI credits a month`],
    ],
  },
  sections: [
    {
      title: "How a note becomes a review",
      points: [
        "Write the note, or import the PDF or Word file you already have.",
        "Ask Fluxo AI for flashcards, a quiz or a summary of it.",
        "Pick your study days and the time of the reminder.",
        "Open the reminder and go through the notes that are due that day.",
      ],
    },
    {
      title: "Why keep notes and cards together",
      paragraphs: [
        "With separate apps you copy facts from your notes into a deck by hand, and the deck stops matching the notes once you edit them. In Fluxo the cards belong to the note, so when an answer makes no sense you open the page it came from and read around it.",
      ],
    },
    {
      title: "When to choose something else",
      points: [
        "You want decks other people have made on almost any topic. Anki and Quizlet have far larger collections.",
        "You already have years of Anki decks. Fluxo doesn't import them.",
        "You want to tune the scheduling algorithm yourself. Anki gives you those settings.",
      ],
    },
    {
      title: "Try it on this site first",
      links: [
        { label: "Turn your notes into flashcards, no sign-up", href: "/tools/notes-to-flashcards/" },
        { label: "Note apps that make flashcards, compared", href: "/blog/note-taking-apps-that-generate-flashcards-fluxo-vs-anki-vs-remnote-vs-mochi-vs-quizlet/" },
        { label: "How to remember what you learn", href: "/blog/how-to-remember-what-you-learn/" },
      ],
    },
  ],
  stores: {
    title: "Start with one note",
    lead: "Add the notes from your last lecture, make a set of cards from them and see what comes back tomorrow.",
  },
  faqTitle: "Questions about notes and flashcards in one app",
  faq: [
    {
      question: "Is there an app that turns notes into flashcards?",
      answer: "Yes. Fluxo makes flashcards from a note you typed or a file you imported. You can edit the cards or write your own.",
    },
    {
      question: "Is Fluxo free?",
      answer: "Yes. The free plan has 3 spaces, 300 notes and 400 AI credits a month, and it includes reviews and sync between devices. Fluxo Boost is an optional subscription.",
    },
    {
      question: "Does it work without the internet?",
      answer: "Notes, cards and reviews work offline and sync when you are back online. Making new cards with AI needs a connection.",
    },
    {
      question: "How does Fluxo decide when to show a note again?",
      answer: "By how well you remembered it last time. The better you know a note, the longer the gap before you see it again.",
    },
  ],
};
