import type { StudyDeckContent } from "@site/data/tools/study-decks/types";
import { localeConfig } from "@site/config/locales";

export const englishVerbs: StudyDeckContent = {
  locale: "de",
  group: "englishVerbs",
  deck: "englishVerbsDe",
  path: localeConfig.de.englishVerbs,
  subjectName: "Englisch",
  cardKind: "word",
  metaTitle: "Unregelmäßige Verben Englisch: Liste, Karteikarten & Quiz",
  metaDescription: "Unregelmäßige Verben Englisch mit Übersetzung: Liste der drei Formen zum Ausdrucken, Karteikarten und Quiz mit 20 Fragen. Kostenlos, ohne Anmeldung.",
  breadcrumb: "Unregelmäßige Verben",
  eyebrow: "Englisch · Kostenlose Karteikarten",
  titleHtml: "Unregelmäßige Verben Englisch: <em>Liste, Karteikarten und Quiz</em>",
  lead: "Über hundert unregelmäßige Verben mit Übersetzung, geordnet danach, wie sich ihre Formen verändern. Lerne sie mit Karteikarten, teste dich im Quiz und drucke die Tabelle aus.",
  facts: ["102 Verben", "Mit Übersetzung", "Kostenlos, ohne Anmeldung"],
  primaryCta: "Quiz mit 20 Verben starten",
  secondaryCta: "Karteikarten aus deinen Notizen",
  ask: {
    card: "Simple Past und Past Participle?",
    which: "{x}: Wie lauten Simple Past und Past Participle?",
    what: "{x}: Um welches Verb geht es?",
  },
  table: {
    title: "Unregelmäßige Verben Englisch: Liste mit Übersetzung",
    text: "Infinitiv, Simple Past und Past Participle mit deutscher Übersetzung. Wo britisches und amerikanisches Englisch sich unterscheiden, stehen beide Formen mit Schrägstrich da.",
    columns: ["Infinitiv", "Simple Past — Past Participle", "Übersetzung"],
    searchLabel: "Verb suchen",
    searchPlaceholder: "Verb eingeben: go, went, gone …",
    searchEmpty: "Kein Verb passt zu „{x}“.",
    keyStyle: "word",
  },
  test: {
    title: "Unregelmäßige Verben Englisch üben: Quiz",
    text: "Jedes Mal 20 neue Fragen: Finde die Formen eines Verbs oder das Verb zu seinen Formen. Die falschen Antworten stammen aus derselben Gruppe, Raten bringt also nichts.",
    quizTitle: "Quiz · Unregelmäßige Verben",
  },
  save: {
    eyebrow: "Auch mit deiner eigenen Vokabelliste",
    title: "Verben, die du ständig vergisst, <em>kommen öfter wieder</em>",
    text: "Füge eine Wortliste aus dem Unterricht oder deinem Schulbuch ein und bekomme in einer halben Minute Quiz und Karteikarten. Speichere sie in Fluxo: Es erinnert dich ans Wiederholen, kurz bevor du etwas vergisst.",
    cta: "Karteikarten aus meinen Notizen erstellen",
  },
  tips: {
    title: "Unregelmäßige Verben Englisch lernen: vier Tipps",
    text: "Vier Gewohnheiten, die mit und ohne Fluxo funktionieren.",
    items: [
      {
        title: "Lerne sie in Gruppen, nicht alphabetisch",
        text: "cut — cut — cut, put — put — put: Sobald du siehst, dass die Formen gleich bleiben, sind zehn Verben so leicht wie eins. Die Tabelle oben ist genau so sortiert.",
      },
      {
        title: "Sprich die drei Formen laut aus",
        text: "begin — began — begun hat einen eigenen Rhythmus. Was du laut sagst, bleibt besser hängen als das, was du nur liest.",
      },
      {
        title: "Erkenne sie in echten Texten",
        text: "Songs, Serien, Artikel, Texte aus dem Englischbuch: Wenn dir eine Vergangenheitsform auffällt, überlege dir die beiden anderen Formen.",
      },
      {
        title: "Wiederhole nach ein paar Tagen",
        text: "Ein Quiz direkt nach dem Lesen prüft nur dein Kurzzeitgedächtnis. Dasselbe Quiz drei bis sechs Tage später zeigt, was bis zur Klassenarbeit hält.",
      },
    ],
  },
  faqTitle: "Fragen zu den unregelmäßigen Verben im Englischen",
  faq: [
    {
      question: "Wie viele unregelmäßige Verben gibt es im Englischen?",
      answer: "Etwa zweihundert, die meisten davon sind aber selten. Welche du für Klassenarbeiten und Prüfungen können musst, hängt von Lehrkraft und Schulbuch ab. Die gut hundert Verben dieser Liste gehören zu den gebräuchlichsten und decken fast alles ab, was dir in Texten und Übungen begegnet.",
    },
    {
      question: "Warum haben manche Verben zwei Formen?",
      answer: "Britisches und amerikanisches Englisch unterscheiden sich manchmal: learnt und learned, dreamt und dreamed. Beides ist richtig, deshalb stehen in der Tabelle beide Formen.",
    },
    {
      question: "Kann ich ohne Anmeldung üben?",
      answer: "Ja. Karteikarten, Quiz und Tabelle laufen im Browser, ohne Konto und ohne Einschränkung.",
    },
    {
      question: "Woher stammen die Formen und Übersetzungen?",
      answer: "Jede Form im Deck wurde mit dem Wiktionary abgeglichen, und jede deutsche Bedeutung gehört zu den deutschen Übersetzungen des englischen Verbs im englischsprachigen Wiktionary. Die Quelle ist unter der Tabelle verlinkt.",
    },
  ],
  relatedTitle: "Weiterlernen",
  related: [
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
