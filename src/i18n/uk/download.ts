import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Завантажити флеш-картки: iPhone, Android і веб",
  metaDescription:
    "Встанови Fluxo безкоштовно з App Store чи Google Play або відкрий у браузері. Роби з нотаток тести й флеш-картки і запам'ятовуй їх з інтервальним повторенням.",
  breadcrumb: "Завантажити",
  titleHtml: `Завантажити <span class="hero-keyword">Fluxo</span> для iPhone, Android і вебу`,
  lead: "Перетворюй нотатки на тести й флеш-картки та запам'ятовуй їх з інтервальним повторенням. Безкоштовно на кожному пристрої, один акаунт усюди.",
  yourDevice: "Твій пристрій",
  platforms: {
    ios: {
      name: "iPhone і iPad",
      desc: "Для iPhone і iPad з iOS 16.4 або новішою.",
      cta: "Завантажити з App Store",
    },
    android: {
      name: "Android",
      desc: "Безкоштовно в Google Play.",
      cta: "Завантажити з Google Play",
    },
    web: {
      name: "Веб",
      desc: "Нічого не треба встановлювати. Відкрий Fluxo у браузері.",
      cta: "Відкрити в браузері",
    },
  },
  faqTitle: "Питання про завантаження Fluxo",
  faq: [
    {
      question: "Fluxo безкоштовний?",
      answer:
        "Так. Fluxo можна безкоштовно завантажити й користуватися ним. Fluxo Boost — це підписка на місяць або рік за бажанням: необмежені Простори й нотатки, більше файлів у нотатках і більше Fluxo AI.",
    },
    {
      question: "Чи є Fluxo для iPad?",
      answer: "Так. Версія з App Store працює на iPhone і iPad з iOS 16.4 або новішою.",
    },
    {
      question: "Чи можна користуватися Fluxo на комп'ютері?",
      answer: "Так. Відкрий app.fluxo.today у браузері й увійди. Нічого не треба встановлювати.",
    },
    {
      question: "Чи синхронізуються нотатки між телефоном і вебом?",
      answer: "Так. Увійди з тим самим акаунтом на кожному пристрої, і нотатки синхронізуються між ними.",
    },
  ],
};
