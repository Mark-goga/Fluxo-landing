import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Ladda ner flashcards-appen: iPhone, Android, webb",
  metaDescription: "Hämta Fluxo gratis i App Store och på Google Play eller öppna i webbläsaren. Gör anteckningar till flashcards och quiz och minns med spridd repetition.",
  breadcrumb: "Ladda ner",
  titleHtml: "Ladda ner <span class=\"hero-keyword\">Fluxo</span> till iPhone, Android och webben",
  lead: "Gör anteckningar till quiz och flashcards och kom ihåg dem med spridd repetition. Gratis på alla enheter, med samma konto överallt.",
  yourDevice: "Din enhet",
  platforms: {
    ios: {
      name: "iPhone och iPad",
      desc: "För iPhone och iPad med iOS 16.4 eller senare.",
      cta: "Hämta i App Store",
    },
    android: { name: "Android", desc: "Gratis på Google Play.", cta: "Ladda ner på Google Play" },
    web: { name: "Webb", desc: "Inget att installera. Öppna Fluxo i webbläsaren.", cta: "Öppna i webbläsaren" },
  },
  faqTitle: "Frågor om att ladda ner Fluxo",
  faq: [
    {
      question: "Är Fluxo gratis?",
      answer: "Ja. Fluxo är gratis att ladda ner och använda. Fluxo Boost är en valfri månads- eller årsprenumeration som ger obegränsat med utrymmen och anteckningar, fler filer i anteckningarna och mer Fluxo AI.",
    },
    {
      question: "Finns det en Fluxo-app för iPad?",
      answer: "Ja. Versionen i App Store fungerar på iPhone och iPad med iOS 16.4 eller senare.",
    },
    {
      question: "Kan jag använda Fluxo på datorn?",
      answer: "Ja. Öppna app.fluxo.today i webbläsaren och logga in. Du behöver inte installera något.",
    },
    {
      question: "Synkas anteckningarna mellan mobilen och webben?",
      answer: "Ja. Logga in med samma konto på varje enhet så synkas anteckningarna mellan dem.",
    },
  ],
};
