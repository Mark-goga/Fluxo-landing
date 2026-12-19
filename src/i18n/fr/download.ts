import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Télécharger l’app de flashcards : iOS, Android, web",
  metaDescription: "Fluxo est gratuit sur iPhone, Android et dans ton navigateur. Transforme tes notes en quiz et en flashcards, puis retiens-les avec la répétition espacée.",
  breadcrumb: "Télécharger",
  titleHtml: "Télécharge <span class=\"hero-keyword\">Fluxo</span> sur iPhone, Android et le web",
  lead: "Transforme tes notes en quiz et en flashcards, et retiens-les grâce à la répétition espacée. Gratuit sur tous tes appareils, avec un seul compte partout.",
  yourDevice: "Ton appareil",
  platforms: {
    ios: {
      name: "iPhone et iPad",
      desc: "Pour iPhone et iPad sous iOS 16.4 ou version ultérieure.",
      cta: "Télécharger dans l’App Store",
    },
    android: { name: "Android", desc: "Gratuit sur Google Play.", cta: "Télécharger sur Google Play" },
    web: {
      name: "Web",
      desc: "Rien à installer. Ouvre Fluxo dans ton navigateur.",
      cta: "Ouvrir dans le navigateur",
    },
  },
  faqTitle: "Questions sur le téléchargement de Fluxo",
  faq: [
    {
      question: "Fluxo est-il gratuit ?",
      answer: "Oui. Fluxo se télécharge et s’utilise gratuitement. Fluxo Boost est un abonnement mensuel ou annuel facultatif qui débloque les espaces et les notes illimités, plus de fichiers dans tes notes et plus d’IA de Fluxo.",
    },
    {
      question: "Existe-t-il une app Fluxo pour iPad ?",
      answer: "Oui. La version de l’App Store fonctionne sur iPhone et iPad sous iOS 16.4 ou version ultérieure.",
    },
    {
      question: "Puis-je utiliser Fluxo sur mon ordinateur ?",
      answer: "Oui. Ouvre app.fluxo.today dans ton navigateur et connecte-toi. Il n’y a rien à installer.",
    },
    {
      question: "Mes notes se synchronisent-elles entre mon téléphone et le web ?",
      answer: "Oui. Connecte-toi avec le même compte sur chaque appareil, et tes notes se synchronisent de l’un à l’autre.",
    },
  ],
};
