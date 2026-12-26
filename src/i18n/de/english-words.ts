import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "de",
  group: "englishWords",
  deck: "englishWordsDe",
  path: localeConfig.de.englishWords,
  updated: "2026-12-25",
  subjectName: "Englisch",
  cardKind: "word",
  metaTitle: "Englisch-Vokabeln lernen: 200 Wörter, Karteikarten & Quiz",
  metaDescription: "200 Englisch-Vokabeln von A1 bis B2 nach Themen, mit Übersetzung und Aussprache: Tabelle, Karteikarten, Quiz mit 20 Fragen. Kostenlos, ohne Anmeldung.",
  breadcrumb: "Englisch-Vokabeln",
  eyebrow: "Englisch · Kostenlose Karteikarten",
  titleHtml: "Englisch-Vokabeln lernen: <em>200 Wörter mit Karteikarten und Quiz</em>",
  lead: "Wörter aus zehn Alltagsthemen von A1 bis B2, jedes mit Übersetzung, Aussprache und Niveau. Lerne sie mit Karteikarten, teste dich im Quiz und finde jedes Wort in der Tabelle.",
  facts: ["200 Wörter, 10 Themen", "Niveau A1–B2", "Kostenlos, ohne Anmeldung"],
  primaryCta: "Quiz mit 20 Wörtern starten",
  secondaryCta: "Karteikarten aus deinen Notizen",
  ask: {
    card: "Was bedeutet das?",
    which: "{x}: Was bedeutet dieses Wort?",
    what: "{x}: Wie heißt das auf Englisch?",
  },
  table: {
    title: "Englisch-Vokabeln nach Themen mit Übersetzung",
    text: "Jedes Thema beginnt mit den leichten Wörtern (A1) und endet mit den schwereren. In der letzten Spalte stehen die britische Aussprache und das Niveau. Gib ein Niveau wie B1 in die Suche ein, um nur diese Wörter zu sehen.",
    columns: ["Englisch", "Deutsch", "Lautschrift und Niveau"],
    searchLabel: "Vokabel suchen",
    searchPlaceholder: "Wort oder Niveau eingeben: kitchen, B1 …",
    searchEmpty: "Kein Wort passt zu „{x}“.",
    keyStyle: "word",
  },
  test: {
    title: "Englisch-Vokabeln üben: Quiz",
    text: "Jedes Mal 20 neue Fragen in beide Richtungen: aus dem Englischen und ins Englische. Die falschen Antworten stammen aus demselben Thema, bloßes Raten hilft also nicht.",
    quizTitle: "Quiz · Englisch-Vokabeln",
  },
  save: {
    eyebrow: "Auch mit deiner eigenen Vokabelliste",
    title: "Wörter, die du ständig vergisst, <em>kommen öfter wieder</em>",
    text: "Füge die Wortliste deiner aktuellen Unit ein und bekomme in einer halben Minute Quiz und Karteikarten. Speichere sie in Fluxo: Es erinnert dich ans Wiederholen, kurz bevor du etwas vergisst.",
    cta: "Karteikarten aus meinen Notizen erstellen",
  },
  tips: {
    title: "Englisch-Vokabeln lernen: So bleiben sie hängen",
    text: "Vier Gewohnheiten, die mit und ohne Fluxo funktionieren.",
    items: [
      {
        title: "Nimm dir ein Thema nach dem anderen vor",
        text: "Zwanzig Wörter rund um die Küche oder den Flughafen merkst du dir leichter als zwanzig zufällige. Wähle über der Karte ein Thema und bleib ein, zwei Tage dabei.",
      },
      {
        title: "Übersetze vom Deutschen ins Englische",
        text: "Ein Wort wiederzuerkennen ist der leichtere Teil. Schau dir die Übersetzung an und sag das englische Wort, bevor du nachsiehst: Diese Richtung brauchst du beim Sprechen und Schreiben.",
      },
      {
        title: "Sprich das Wort laut aus",
        text: "Wörter wie cupboard, knife oder island klingen anders, als man sie schreibt. Sag sie einmal mit der Lautschrift vor Augen, dann gewöhnst du dir nichts Falsches an.",
      },
      {
        title: "Komm nach ein paar Tagen zurück",
        text: "Ein Quiz direkt nach dem Lesen prüft nur dein Kurzzeitgedächtnis. Dasselbe Quiz drei bis sechs Tage später zeigt, welche Wörter wirklich sitzen.",
      },
    ],
  },
  faqTitle: "Fragen zu Englisch-Vokabeln",
  faq: [
    {
      question: "Wie viele englische Wörter gehören zu A1, A2, B1 und B2?",
      answer: "Eine einzige offizielle Liste gibt es nicht. Das CEFR-J Vocabulary Profile, das diese Seite verwendet, ordnet etwa 1.160 Wörter A1 zu, 1.410 A2, 2.450 B1 und 2.780 B2. Die 200 Wörter hier sind eine Auswahl aus zehn Alltagsthemen, nicht die ganze Liste.",
    },
    {
      question: "Woher stammen Niveaus, Übersetzungen und Aussprache?",
      answer: "Angegeben ist das Niveau, das das CEFR-J Vocabulary Profile der Universität für Fremdsprachen Tokio dem Wort zuordnet. Jede Übersetzung ist im englischsprachigen Wiktionary belegt: Sie steht dort bei den Übersetzungen des englischen Wortes, oder ihr eigener Eintrag erklärt sie mit diesem Wort. Von dort stammt auch die Aussprache, für die ganze Tabelle in einer einheitlichen Schreibweise.",
    },
    {
      question: "Wie lese ich die Lautschrift?",
      answer: "Es ist das Internationale Phonetische Alphabet für britisches Englisch. Das Zeichen ˈ steht vor der betonten Silbe, ː macht einen Vokal lang, und ein Laut in Klammern kann wegfallen: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Kann ich ohne Anmeldung lernen?",
      answer: "Ja. Karteikarten, Quiz und Tabelle laufen im Browser, ohne Konto und ohne Einschränkung. Du meldest dich nur an, um das Deck in Fluxo zu speichern.",
    },
  ],
  relatedTitle: "Weiterlernen",
  related: [
    {
      kind: "Kostenlose Karteikarten",
      title: "Unregelmäßige Verben Englisch",
      text: "102 Verben mit ihren drei Formen und Übersetzung, Karteikarten und Quiz.",
      go: "Zu den Verben",
      target: "englishVerbs",
    },
    {
      kind: "Kostenloses Tool",
      title: "Karteikarten aus deinen Notizen",
      text: "Füge einen beliebigen Text ein und erhalte mit KI Karteikarten oder ein Quiz.",
      go: "Tool öffnen",
      target: "generator",
    },
    {
      kind: "App",
      title: "Fluxo auf deinem Handy",
      text: "Deine Decks mit Erinnerungen zum Wiederholen (Spaced Repetition) auf iPhone und Android.",
      go: "Herunterladen",
      target: "download",
    },
  ],
};
