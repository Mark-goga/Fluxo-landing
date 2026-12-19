import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Karteikarten-App herunterladen: iPhone, Android, Web",
  metaDescription:
    "Hol dir Fluxo kostenlos im App Store, bei Google Play oder im Browser. Mach aus Notizen Quizze und Karteikarten und merk sie dir mit Spaced Repetition.",
  breadcrumb: "Download",
  titleHtml: `<span class="hero-keyword">Fluxo</span> für iPhone, Android und Web herunterladen`,
  lead: "Mach aus Notizen Quizze und Karteikarten und merk sie dir mit Spaced Repetition. Kostenlos auf jedem Gerät, mit einem Konto überall.",
  yourDevice: "Dein Gerät",
  platforms: {
    ios: {
      name: "iPhone & iPad",
      desc: "Für iPhone und iPad ab iOS 16.4.",
      cta: "Im App Store laden",
    },
    android: {
      name: "Android",
      desc: "Kostenlos bei Google Play.",
      cta: "Bei Google Play holen",
    },
    web: {
      name: "Web",
      desc: "Keine Installation nötig. Öffne Fluxo im Browser.",
      cta: "Im Browser öffnen",
    },
  },
  faqTitle: "Fragen zum Download von Fluxo",
  faq: [
    {
      question: "Ist Fluxo kostenlos?",
      answer:
        "Ja. Fluxo kannst du kostenlos laden und nutzen. Fluxo Boost ist ein optionales Monats- oder Jahresabo mit unbegrenzten Spaces und Notizen, mehr Dateien in Notizen und mehr Fluxo AI.",
    },
    {
      question: "Gibt es Fluxo für das iPad?",
      answer: "Ja. Die Version aus dem App Store läuft auf iPhone und iPad mit iOS 16.4 oder neuer.",
    },
    {
      question: "Kann ich Fluxo am Computer nutzen?",
      answer: "Ja. Öffne app.fluxo.today im Browser und melde dich an. Du musst nichts installieren.",
    },
    {
      question: "Synchronisieren sich meine Notizen zwischen Handy und Web?",
      answer: "Ja. Melde dich auf jedem Gerät mit demselben Konto an, dann synchronisieren sich deine Notizen.",
    },
  ],
};
