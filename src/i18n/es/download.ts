import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Descarga la app de flashcards: iPhone, Android y web",
  metaDescription:
    "Consigue Fluxo gratis en App Store y Google Play, o ábrelo en tu navegador. Convierte tus apuntes en tests y flashcards y recuérdalos con repetición espaciada.",
  breadcrumb: "Descargar",
  titleHtml: `Descarga <span class="hero-keyword">Fluxo</span> para iPhone, Android y web`,
  lead: "Convierte tus apuntes en tests y flashcards y recuérdalos con repetición espaciada. Gratis en todos tus dispositivos, con una sola cuenta.",
  yourDevice: "Tu dispositivo",
  platforms: {
    ios: {
      name: "iPhone y iPad",
      desc: "Para iPhone y iPad con iOS 16.4 o posterior.",
      cta: "Descargar en App Store",
    },
    android: {
      name: "Android",
      desc: "Gratis en Google Play.",
      cta: "Disponible en Google Play",
    },
    web: {
      name: "Web",
      desc: "Sin instalar nada. Abre Fluxo en tu navegador.",
      cta: "Abrir en el navegador",
    },
  },
  faqTitle: "Preguntas sobre la descarga de Fluxo",
  faq: [
    {
      question: "¿Fluxo es gratis?",
      answer:
        "Sí. Fluxo se descarga y se usa gratis. Fluxo Boost es una suscripción mensual o anual opcional que desbloquea Espacios y apuntes ilimitados, más archivos en tus apuntes y más Fluxo AI.",
    },
    {
      question: "¿Hay una app de Fluxo para iPad?",
      answer: "Sí. La versión de App Store funciona en iPhone y iPad con iOS 16.4 o posterior.",
    },
    {
      question: "¿Puedo usar Fluxo en el ordenador?",
      answer: "Sí. Abre app.fluxo.today en tu navegador e inicia sesión. No hay nada que instalar.",
    },
    {
      question: "¿Mis apuntes se sincronizan entre el móvil y la web?",
      answer: "Sí. Inicia sesión con la misma cuenta en cada dispositivo y tus apuntes se sincronizan entre ellos.",
    },
  ],
};
