import type { AnswerCopy } from "@kit/lib/pages/answer-page";
import { boostDollarFirst as boost } from "@site/config/pricing";

export const remnoteVsObsidian: AnswerCopy = {
  metaTitle: "RemNote vs Obsidian: Which One to Study With",
  metaDescription:
    "RemNote vs Obsidian for students: flashcards, offline work, sync, price and where your notes are kept, checked on the official sites in December 2026.",
  eyebrow: "Study apps compared",
  title: "RemNote vs Obsidian: which one to study with",
  answer:
    "Pick RemNote if you study for exams: flashcards and spaced repetition are built into the notes. Pick Obsidian if you want a long-term library of plain files on your own device; flashcards there need a community plugin. Both have a free version and both work offline.",
  updatedLabel: "Checked",
  updated: "2026-12-23",
  breadcrumb: "RemNote vs Obsidian",
  facts: {
    title: "The short version",
    rows: [
      ["Exams and memorizing", "RemNote: cards are made inside the notes and scheduled for you"],
      ["A knowledge base for years", "Obsidian: Markdown files in a folder that any editor can open"],
      ["Free version", "RemNote limits some study tools. Obsidian is free for any use, and you pay only for add-on services"],
      ["Offline", "Both. In RemNote use the desktop or mobile app, not the browser"],
      ["Setup", "RemNote works for study right away. Obsidian needs a plugin and some reading first"],
    ],
  },
  comparison: {
    title: "RemNote, Obsidian and Fluxo side by side",
    lead: "Fluxo is our own app. It is here because it solves the same problem another way: AI makes the cards from your notes.",
    columns: ["App", "Flashcards", "Spaced repetition", "Where notes are kept", "Platforms", "Price"],
    rows: [
      {
        cells: [
          "RemNote",
          "Built in: written inside the notes or made by AI",
          "Built in: FSRS or Anki SM-2",
          "Synced to your account; the desktop app keeps a copy",
          "Web, Windows, Mac, Linux, iOS, Android",
          "Free; Pro $96 a year",
        ],
        href: "https://www.remnote.com/pricing",
      },
      {
        cells: [
          "Obsidian",
          "With the community plugin Spaced Repetition",
          "In the same plugin: FSRS or SM-2",
          "Markdown files on your device",
          "Windows, Mac, Linux, iOS, Android",
          "Free; Sync from $4 a month",
        ],
        href: "https://obsidian.md/pricing",
      },
      {
        cells: [
          "Fluxo",
          "Built in: AI makes them from your note, or you write them",
          "Built in: each note comes back when you start forgetting it",
          "On your device, synced to your account",
          "Web, iOS, Android",
          `Free; Boost ${boost.monthly} a month`,
        ],
        own: true,
      },
    ],
    note: "Prices and features are from each app's own site on December 23, 2026. Check them there before you pay.",
  },
  sections: [
    {
      title: "Flashcards decide it for most students",
      paragraphs: [
        "In RemNote a line of your notes can be a flashcard, so the card and its context stay together. The free plan has unlimited notes and cards and lets you schedule one exam: you set the date, and reviews are planned around it.",
        "Obsidian has no flashcards of its own. The free community plugin Spaced Repetition adds them: you mark a line as question::answer, tag the note, and review inside the app. It works, but you set it up yourself.",
      ],
    },
    {
      title: "Offline work and your files",
      paragraphs: [
        "Obsidian keeps notes as Markdown files on your device. You need neither an account nor a connection, and the files stay readable if you leave the app.",
        "RemNote's desktop and mobile apps also work offline after the first login and sync later. The browser version keeps working only until you close or refresh the tab. Most AI features need a connection.",
      ],
    },
    {
      title: "What you pay for",
      points: [
        "RemNote Free covers 3 annotated PDFs, 5 image occlusion cards and 250 AI credits a month. Pro removes the first two limits and gives 1,000 credits, for $8 a month billed yearly.",
        "Obsidian is free for personal and commercial use. Its own Sync is $4 a month billed yearly or $5 billed monthly, and students get 40% off.",
      ],
    },
    {
      title: "When neither fits",
      paragraphs: [
        "If your notes are ready and making cards is what you keep putting off, look at apps that make the cards for you. Fluxo does this from a note or an imported PDF. It has no graph of linked notes and doesn't import Anki decks, so for those stay with Obsidian or RemNote.",
      ],
      links: [
        { label: "Turn your notes into flashcards, no sign-up", href: "/tools/notes-to-flashcards/" },
        { label: "RemNote alternatives for students", href: "/blog/remnote-alternative-6-tools-for-note-takers-who-study/" },
        { label: "Obsidian vs Notion for students", href: "/blog/obsidian-vs-notion-for-students-plus-fluxo-and-4-alternatives/" },
        { label: "Anki vs RemNote", href: "/blog/anki-vs-remnote-which-fits-your-study-stack/" },
      ],
    },
  ],
  stores: {
    title: "Let the cards make themselves",
    lead: "Put one lecture's notes into Fluxo, ask for flashcards and see which ones you still know tomorrow.",
  },
  faqTitle: "Questions about RemNote and Obsidian",
  faq: [
    {
      question: "Is RemNote better than Obsidian for studying?",
      answer: "For exams, usually yes: flashcards, spaced repetition and an exam scheduler are built in. Obsidian suits long-term notes better, and there you add flashcards with a plugin.",
    },
    {
      question: "Can Obsidian do spaced repetition?",
      answer: "Yes, with the free community plugin Spaced Repetition. It reviews flashcards and whole notes with the FSRS or SM-2 algorithm.",
    },
    {
      question: "Does RemNote work offline?",
      answer: "Yes. The desktop and mobile apps work offline once you have logged in, and changes sync when you are back online. In a browser it works offline only while the tab stays open.",
    },
    {
      question: "Is Obsidian free for students?",
      answer: "Obsidian is free for everyone. Students get 40% off its paid add-ons, Sync and Publish.",
    },
  ],
};
