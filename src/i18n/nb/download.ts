import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Last ned flashcards-appen: iPhone, Android og web",
  metaDescription: "Last ned Fluxo gratis fra App Store og Google Play, eller åpne i nettleseren. Gjør notater til flashcards og quizer og husk dem med spredt repetisjon.",
  breadcrumb: "Last ned",
  titleHtml: "Last ned <span class=\"hero-keyword\">Fluxo</span> til iPhone, Android og web",
  lead: "Gjør notater til quizer og flashcards, og husk dem med spredt repetisjon. Gratis på alle enheter, med samme konto overalt.",
  yourDevice: "Enheten din",
  platforms: {
    ios: {
      name: "iPhone og iPad",
      desc: "For iPhone og iPad med iOS 16.4 eller nyere.",
      cta: "Last ned fra App Store",
    },
    android: { name: "Android", desc: "Gratis på Google Play.", cta: "Last ned fra Google Play" },
    web: { name: "Web", desc: "Ingenting å installere. Åpne Fluxo i nettleseren.", cta: "Åpne i nettleseren" },
  },
  faqTitle: "Spørsmål om å laste ned Fluxo",
  faq: [
    {
      question: "Er Fluxo gratis?",
      answer: "Ja. Fluxo er gratis å laste ned og bruke. Fluxo Boost er et valgfritt månedlig eller årlig abonnement som gir ubegrenset med områder og notater, flere filer i notatene og mer Fluxo KI.",
    },
    {
      question: "Finnes det en Fluxo-app for iPad?",
      answer: "Ja. Versjonen i App Store virker på iPhone og iPad med iOS 16.4 eller nyere.",
    },
    {
      question: "Kan jeg bruke Fluxo på datamaskinen?",
      answer: "Ja. Åpne app.fluxo.today i nettleseren og logg inn. Du trenger ikke å installere noe.",
    },
    {
      question: "Synkroniseres notatene mellom mobilen og web?",
      answer: "Ja. Logg inn med samme konto på hver enhet, så synkroniseres notatene mellom dem.",
    },
  ],
};
