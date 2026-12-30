import { localeConfig } from "@site/config/locales";
import { gradePagePaths } from "@site/data/tools/grades/registry";
import { gradeRules } from "@site/data/tools/grades/rules";
import type { GradePageContent } from "@site/data/tools/grades/types";
import { numberLabel } from "@site/lib/tools/grades/format";

const { points, scoreKeys } = gradeRules.de;
const words: Record<string, string> = { "1": "sehr gut", "2": "gut", "3": "befriedigend", "4": "ausreichend", "5": "mangelhaft", "6": "ungenügend" };
const decimal = (value: number) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
const lowest = (id: string, grade: string) => {
  const from = scoreKeys.find((key) => key.id === id)?.steps.findLast((step) => step.grade.startsWith(grade))?.from ?? 0;
  return from === 0 ? "darunter" : `ab ${numberLabel(from, "de-DE")} %`;
};

export const gradePoints: GradePageContent = {
  locale: "de",
  path: gradePagePaths.dePoints,
  metaTitle: "Notenpunkte in Noten: Tabelle 0–15, Prozent und Rechner",
  metaDescription:
    "Notenpunkte in Noten umrechnen: Tabelle von 15 bis 0 mit Dezimalnote. Dazu Prozent und Punkte einer Arbeit in Note, nach Abitur-, NRW- und IHK-Schlüssel.",
  breadcrumbs: [{ label: "Fluxo", href: "/de/" }, { label: "Notenpunkte in Noten" }],
  titleHtml: "Notenpunkte in Noten <em>umrechnen</em>",
  lead: "Tippe auf deine Punkte und sieh sofort die Note. Du hast Prozent oder die Punkte einer Arbeit? Wechsle oben im Rechner.",
  tools: [
    {
      kind: "score",
      rules: "de",
      copy: {
        tabsLabel: "Was willst du umrechnen?",
        tabs: { points: "Notenpunkte", percent: "Prozent", test: "Arbeit" },
        points: {
          title: "Wie viele Notenpunkte hast du?",
          label: "Oder ein Punkteschnitt mit Komma",
          placeholder: "z. B. 10,5",
          invalid: "Gib einen Wert von 0 bis 15 ein, zum Beispiel 11 oder 10,5.",
          decimal: "Dezimalnote",
          percent: "In der schriftlichen Abiturprüfung gibt es das ab {percent} %.",
          gridLabel: "Notenpunkte auswählen",
        },
        percent: { title: "Wie viel Prozent hast du erreicht?", label: "Prozent", placeholder: "z. B. 75" },
        test: { title: "Wie viele Punkte hat die Arbeit?", got: "Deine Punkte", max: "Höchstpunktzahl", percent: "Das sind {percent} %." },
        invalid: "Gib eine Zahl ein, zum Beispiel 34 oder 34,5.",
        tooMany: "Das ist mehr, als es zu erreichen gibt. Prüfe die Eingabe.",
        keys: {
          own: { name: "Dein Schlüssel", note: "Mit deinen Grenzen" },
          abitur: { name: "Oberstufe", note: "KMK-Schlüssel der Abiturprüfung" },
          class10: { name: "Klasse 10, NRW", note: "Zentrale Prüfungen (ZP10), gerundet" },
          ihk: { name: "IHK-Prüfung", note: "Schlüssel für Berufsabschlüsse" },
        },
        gradeOf: {
          "1": "{points} Punkte sind sehr gut.",
          "2": "{points} Punkte sind gut.",
          "3": "{points} Punkte sind befriedigend.",
          "4": "{points} Punkte sind ausreichend.",
          "5": "{points} Punkte sind mangelhaft.",
          "6": "{points} Punkte sind ungenügend.",
        },
        next: "Noch {missing} bis zur {grade}",
        best: "Besser geht es nicht",
        ownTitle: "Schlüssel deiner Schule eintragen",
        ownText: "Ab wie viel Prozent gibt es bei euch welche Note? Der Schlüssel steht oft unter der Arbeit oder deine Lehrkraft kennt ihn.",
        ownFrom: "{grade} ab %",
        ownInvalid: "Jede bessere Note muss mehr Prozent verlangen als die nächste, höchstens 100.",
        rowsTitle: "So viele Punkte brauchst du von {max}",
        rowsTitlePercent: "ab {n}",
        rowsGrade: "Note",
        pointCount: { one: "{n} Punkt", other: "{n} Punkte" },
        onward: "Beim nächsten Mal mehr Punkte? Füge deine Notizen ein und übe mit einem Quiz.",
        onwardCta: "Quiz erstellen",
      },
    },
  ],
  tables: [
    {
      id: "tabelle",
      title: "Notenpunkte-Tabelle: 15 bis 0 Punkte",
      text: "Je drei Punktwerte gehören zu einer Note: mit Plus, glatt und mit Minus. Die Prozentwerte gelten für die schriftliche Abiturprüfung. Spätestens in der Qualifikationsphase sollen Klausuren an diesen Maßstab heranführen.",
      columns: ["Punkte", "Note", "Dezimal", "in Worten", "Abitur"],
      rows: points.rows.map((row) => [
        String(row.points),
        row.grade,
        decimal(points.decimal(row.points)),
        words[row.grade.charAt(0)],
        row.percent === 0 ? "unter 20 %" : `ab ${row.percent} %`,
      ]),
      note: "Dezimalnote = (17 − Punkte) : 3, auf eine Stelle gerundet. Für 0 Punkte gilt die 6.",
    },
    {
      id: "prozent",
      title: "Prozent in Note: drei Schlüssel im Vergleich",
      text: "75 % sind nicht überall dieselbe Note. Einen Schlüssel für alle Klassen und Schulen gibt es nicht. Diese drei sind amtlich, gelten aber nur für ihre Prüfung.",
      columns: ["Note", "Oberstufe (KMK)", "Klasse 10, NRW", "IHK"],
      rows: Object.entries(words).map(([grade, word]) => [`${grade} · ${word}`, lowest("abitur", grade), lowest("class10", grade), lowest("ihk", grade)]),
      note: "Klasse 10, NRW: Das Ministerium nennt etwa 45 % für die 4, etwa 18 % für die 5 und gleiche Abstände darüber. Daraus folgen gerundet 59, 73 und 87 %. Verbindlich ist die Tabelle der jeweiligen Prüfung.",
    },
  ],
  example: {
    title: "Punkte einer Arbeit in eine Note umrechnen",
    text: "Ein Beispiel mit 34 von 50 Punkten in einer Klausur der Oberstufe.",
    steps: [
      { title: "Prozent ausrechnen", text: "Erreichte Punkte geteilt durch die Höchstpunktzahl, mal 100: 34 : 50 × 100 = 68 %." },
      { title: "Im Schlüssel nachsehen", text: "68 % liegen über 65 % und unter 70 %. Das sind 9 Notenpunkte, also eine 3 plus." },
      { title: "Nächste Stufe finden", text: "Für die 2 minus braucht es 70 %, bei 50 Punkten also 35. Ein einziger Punkt hat gefehlt." },
    ],
  },
  save: {
    eyebrow: "Bis zur nächsten Klausur",
    title: "Oft fehlen nur ein, zwei Punkte. <em>Hol sie dir mit Übung.</em>",
    text: "Füge deine Notizen zum Thema ein und bekomme in einer halben Minute ein Quiz und Karteikarten. In Fluxo gespeichert, kommen sie zurück, kurz bevor du den Stoff vergisst.",
    cta: "Quiz aus meinen Notizen erstellen",
    fineprint: "Kostenlos, ohne Anmeldung. Ein Konto brauchst du nur zum Speichern.",
  },
  faqTitle: "Häufige Fragen zu Notenpunkten",
  faq: [
    { question: "Wie viele Punkte sind eine 2?", answer: "12, 11 und 10 Punkte: 12 ist eine 2 plus, 11 eine glatte 2 und 10 eine 2 minus." },
    {
      question: "Welche Note sind 75 Prozent?",
      answer: "In der Oberstufe sind 75 % nach dem Abitur-Schlüssel 11 Punkte, also eine 2. Nach dem Schlüssel der zehnten Klasse in NRW ist es ebenfalls eine 2. In einer IHK-Prüfung reichen 75 % nur für eine 3.",
    },
    {
      question: "Wie rechne ich einen Punkteschnitt mit Komma um?",
      answer: "Mit der Formel (17 − Punkte) : 3. Aus 10,5 Punkten wird (17 − 10,5) : 3 = 2,17, also rund 2,2. Der Rechner nimmt Werte mit Komma direkt an.",
    },
    {
      question: "Ab wie viel Prozent gibt es eine 4?",
      answer: "Im Abitur-Schlüssel beginnt die 4 minus bei 40 % und die glatte 4 bei 45 %. In den Prüfungen der zehnten Klasse in NRW sind es etwa 45 %, bei der IHK 50 %.",
    },
    {
      question: "Gilt der Prozent-Schlüssel auch für meine Klassenarbeit?",
      answer: "Nicht automatisch. In Klassenarbeiten legen Schule, Fachkonferenz oder Lehrkraft die Grenzen fest. Kennst du sie, trag sie unter „Schlüssel deiner Schule eintragen“ ein, dann rechnet die Seite damit.",
    },
    {
      question: "Warum hat 15 Punkte die Dezimalnote 0,7?",
      answer: "Weil 15 Punkte eine 1 plus sind und die Formel mit Plus und Minus weiterzählt: (17 − 15) : 3 = 0,67. Auf dem Abiturzeugnis ist 1,0 trotzdem der beste Schnitt.",
    },
  ],
  sources: {
    title: "Woher die Schlüssel kommen",
    text: "Stand: 30. Dezember 2026. Alle drei Schlüssel stammen aus den amtlichen Texten.",
    items: [
      {
        title: "Notenpunkte und Abitur",
        text: "Umrechnung der Noten (9.2) und Prozentwerte (Anlage 1), Fassung vom 6. Juni 2024:",
        href: "https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/1972/1972_07_07-VB-gymnasiale-Oberstufe-Abiturpruefung.pdf",
        link: "KMK-Vereinbarung (PDF)",
      },
      {
        title: "Klasse 10 in Nordrhein-Westfalen",
        text: "Grenzen der Zentralen Prüfungen:",
        href: "https://www.standardsicherung.schulministerium.nrw.de/zentrale-pruefungen-10/zp10-fragen-und-antworten",
        link: "Standardsicherung NRW",
      },
      {
        title: "IHK-Prüfungen",
        text: "Hundert-Punkte-Schlüssel der Musterprüfungsordnung, § 24, November 2025:",
        href: "https://www.bibb.de/dokumente/pdf/HA120.pdf",
        link: "Richtlinie des BIBB (PDF)",
      },
    ],
  },
  relatedTitle: "Weiter mit",
  related: [
    { kind: "Rechner", title: "Notenrechner", text: "Notendurchschnitt mit Gewichtung und die Note, die du als Nächstes brauchst.", href: gradePagePaths.deAverage, go: "Schnitt berechnen" },
    { kind: "Kostenloses Tool", title: "Karteikarten aus deinen Notizen", text: "Füge einen Text ein und erhalte mit KI Karteikarten oder ein Quiz.", href: localeConfig.de.generator, go: "Tool öffnen" },
    { kind: "Kostenlose Karteikarten", title: "Englisch-Vokabeln", text: "200 Wörter nach Themen mit Übersetzung, Karteikarten und Quiz.", href: localeConfig.de.englishWords, go: "Vokabeln lernen" },
  ],
};
