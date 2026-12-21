import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Download de flashcards-app: iPhone, Android en web",
  metaDescription: "Download Fluxo gratis in de App Store en Google Play, of open het in je browser. Maak flashcards van je notities en onthoud ze met gespreide herhaling.",
  breadcrumb: "Downloaden",
  titleHtml: "Download <span class=\"hero-keyword\">Fluxo</span> voor iPhone, Android en web",
  lead: "Maak van je notities quizzen en flashcards en onthoud ze met gespreide herhaling. Gratis op elk apparaat, met één account overal.",
  yourDevice: "Jouw apparaat",
  platforms: {
    ios: {
      name: "iPhone en iPad",
      desc: "Voor iPhone en iPad met iOS 16.4 of nieuwer.",
      cta: "Download in de App Store",
    },
    android: { name: "Android", desc: "Gratis in Google Play.", cta: "Ontdek het op Google Play" },
    web: { name: "Web", desc: "Niets te installeren. Open Fluxo in je browser.", cta: "Openen in browser" },
  },
  faqTitle: "Vragen over het downloaden van Fluxo",
  faq: [
    {
      question: "Is Fluxo gratis?",
      answer: "Ja. Fluxo is gratis te downloaden en te gebruiken. Fluxo Boost is een optioneel maand- of jaarabonnement met onbeperkt ruimtes en notities, meer bestanden in je notities en meer Fluxo AI.",
    },
    {
      question: "Is er een Fluxo-app voor iPad?",
      answer: "Ja. De App Store-versie werkt op iPhone en iPad met iOS 16.4 of nieuwer.",
    },
    {
      question: "Kan ik Fluxo op mijn computer gebruiken?",
      answer: "Ja. Open app.fluxo.today in je browser en log in. Je hoeft niets te installeren.",
    },
    {
      question: "Synchroniseren mijn notities tussen mijn telefoon en het web?",
      answer: "Ja. Log op elk apparaat in met hetzelfde account en je notities synchroniseren tussen al je apparaten.",
    },
  ],
};
