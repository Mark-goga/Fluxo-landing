import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Aplikacja do fiszek: iPhone, Android i przeglądarka",
  metaDescription: "Fluxo za darmo: App Store, Google Play i przeglądarka. Zamieniaj notatki w quizy i fiszki i zapamiętuj je dzięki powtórkom rozłożonym w czasie.",
  breadcrumb: "Pobierz",
  titleHtml: "Pobierz <span class=\"hero-keyword\">Fluxo</span> na iPhone’a, Androida i do przeglądarki",
  lead: "Zamieniaj notatki w quizy i fiszki, a potem zapamiętuj je dzięki powtórkom rozłożonym w czasie. Za darmo na każdym urządzeniu, z jednym kontem wszędzie.",
  yourDevice: "Twoje urządzenie",
  platforms: {
    ios: {
      name: "iPhone i iPad",
      desc: "Na iPhone’a i iPada z iOS 16.4 lub nowszym.",
      cta: "Pobierz w App Store",
    },
    android: { name: "Android", desc: "Za darmo w Google Play.", cta: "Pobierz z Google Play" },
    web: {
      name: "Przeglądarka",
      desc: "Bez instalacji. Otwórz Fluxo w przeglądarce.",
      cta: "Otwórz w przeglądarce",
    },
  },
  faqTitle: "Pytania o pobieranie Fluxo",
  faq: [
    {
      question: "Czy z Fluxo można korzystać za darmo?",
      answer: "Tak. Fluxo możesz pobrać i używać za darmo. Fluxo Boost to opcjonalna subskrypcja miesięczna lub roczna, która daje nieograniczoną liczbę przestrzeni i notatek, więcej plików w notatkach i więcej Fluxo AI.",
    },
    {
      question: "Czy jest aplikacja Fluxo na iPada?",
      answer: "Tak. Wersja z App Store działa na iPhonie i iPadzie z iOS 16.4 lub nowszym.",
    },
    {
      question: "Czy mogę korzystać z Fluxo na komputerze?",
      answer: "Tak. Otwórz app.fluxo.today w przeglądarce i zaloguj się. Niczego nie trzeba instalować.",
    },
    {
      question: "Czy notatki synchronizują się między telefonem a przeglądarką?",
      answer: "Tak. Zaloguj się na to samo konto na każdym urządzeniu, a notatki będą się między nimi synchronizować.",
    },
  ],
};
