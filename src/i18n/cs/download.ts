import type { DownloadContent } from "@kit/lib/download";

export const download: DownloadContent = {
  metaTitle: "Stáhnout aplikaci na kartičky: iPhone, Android, web",
  metaDescription: "Stáhni si Fluxo zdarma z App Store a Google Play, nebo ho otevři v prohlížeči. Z poznámek kartičky a kvízy a opakování s odstupem, ať si je pamatuješ.",
  breadcrumb: "Stáhnout",
  titleHtml: "Stáhni si <span class=\"hero-keyword\">Fluxo</span> pro iPhone, Android i web",
  lead: "Z poznámek udělej kvízy a kartičky na učení a díky opakování s odstupem si je zapamatuj. Zdarma na každém zařízení, s jedním účtem všude.",
  yourDevice: "Tvoje zařízení",
  platforms: {
    ios: {
      name: "iPhone a iPad",
      desc: "Pro iPhone a iPad s iOS 16.4 nebo novějším.",
      cta: "Stáhnout z App Store",
    },
    android: { name: "Android", desc: "Zdarma na Google Play.", cta: "Stáhnout z Google Play" },
    web: { name: "Web", desc: "Nic neinstaluješ. Otevři Fluxo v prohlížeči.", cta: "Otevřít v prohlížeči" },
  },
  faqTitle: "Časté dotazy ke stažení Fluxo",
  faq: [
    {
      question: "Je Fluxo zdarma?",
      answer: "Ano. Fluxo si můžeš zdarma stáhnout i používat. Fluxo Boost je volitelné měsíční nebo roční předplatné, které přidává neomezené prostory a poznámky, víc souborů v poznámkách a víc Fluxo AI.",
    },
    {
      question: "Existuje Fluxo pro iPad?",
      answer: "Ano. Verze z App Store běží na iPhonu i iPadu s iOS 16.4 nebo novějším.",
    },
    {
      question: "Můžu Fluxo používat na počítači?",
      answer: "Ano. Otevři app.fluxo.today v prohlížeči a přihlas se. Nic neinstaluješ.",
    },
    {
      question: "Synchronizují se poznámky mezi telefonem a webem?",
      answer: "Ano. Přihlas se na každém zařízení stejným účtem a poznámky se mezi nimi synchronizují.",
    },
  ],
};
