import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishVerbs: StudyDeckContent = {
  locale: "cs",
  group: "englishVerbs",
  deck: "englishVerbsCs",
  path: localeConfig.cs.englishVerbs,
  subjectName: "Angličtina",
  cardKind: "word",
  metaTitle: "Nepravidelná slovesa angličtina: tabulka, kartičky a test",
  metaDescription: "Nepravidelná slovesa angličtina s překladem: tabulka tří tvarů k vytištění, kartičky a test s 20 otázkami. Zdarma a bez registrace.",
  breadcrumb: "Nepravidelná slovesa",
  eyebrow: "Angličtina · Kartičky zdarma",
  titleHtml: "Nepravidelná slovesa angličtina: <em>tabulka, kartičky a test</em>",
  lead: "Více než sto nepravidelných sloves s překladem, seřazených podle toho, jak se mění jejich tvary. Uč se je s kartičkami, ověř se v testu a tabulku si vytiskni.",
  facts: ["102 sloves", "S překladem", "Zdarma, bez registrace"],
  primaryCta: "Spustit test z 20 sloves",
  secondaryCta: "Kartičky z tvých poznámek",
  ask: {
    card: "Past simple a past participle?",
    which: "{x}: jaký je past simple a past participle?",
    what: "{x}: o které sloveso jde?",
  },
  table: {
    title: "Nepravidelná slovesa angličtina: tabulka s překladem",
    text: "Infinitiv, past simple a past participle s českým překladem. Kde se britská a americká angličtina liší, jsou obě podoby oddělené lomítkem.",
    columns: ["Infinitiv", "Past simple — Past participle", "Překlad"],
    searchLabel: "Najít sloveso",
    searchPlaceholder: "Napiš sloveso: go, went, gone…",
    searchEmpty: "Žádné sloveso neodpovídá „{x}“.",
    keyStyle: "word",
  },
  test: {
    title: "Nepravidelná slovesa angličtina: test a procvičování",
    text: "Pokaždé nová sada 20 otázek: najdi tvary slovesa, nebo sloveso podle jeho tvarů. Špatné možnosti jsou ze stejné skupiny, takže hádání nepomůže.",
    quizTitle: "Test · nepravidelná slovesa",
  },
  save: {
    eyebrow: "Funguje i s tvým vlastním seznamem slovíček",
    title: "Slovesa, která pořád zapomínáš, <em>se ti vracejí častěji</em>",
    text: "Vlož seznam slovíček z hodiny nebo z učebnice a za půl minuty máš test a kartičky. Ulož je do Fluxo: připomene ti opakování těsně předtím, než by ti věc vypadla z hlavy.",
    cta: "Vytvořit kartičky z mých poznámek",
  },
  tips: {
    title: "Jak se učit nepravidelná slovesa",
    text: "Čtyři návyky, které fungují s Fluxo i bez něj.",
    items: [
      {
        title: "Uč se je po skupinách, ne podle abecedy",
        text: "cut — cut — cut, put — put — put: když vidíš, že se tvary nemění, je deset sloves stejně snadných jako jedno. Tabulka výše je seřazená právě takhle.",
      },
      {
        title: "Říkej všechny tři tvary nahlas",
        text: "begin — began — begun má svůj rytmus. Co řekneš nahlas, si zapamatuješ líp než to, co jen čteš.",
      },
      {
        title: "Všímej si jich ve skutečných textech",
        text: "Písničky, seriály, články: když zaznamenáš tvar minulého času, vybav si i zbylé dva.",
      },
      {
        title: "Vrať se po pár dnech",
        text: "Test hned po čtení prověří krátkodobou paměť. Stejný test za tři až šest dní ukáže, co ti vydrží až do písemky.",
      },
    ],
  },
  faqTitle: "Otázky k nepravidelným slovesům v angličtině",
  faq: [
    {
      question: "Kolik nepravidelných sloves je v angličtině?",
      answer: "Zhruba dvě stě, ale většina z nich je vzácná. Stovka sloves v tomto seznamu pokrývá téměř každé nepravidelné sloveso, na které narazíš v textech, cvičeních i školních testech.",
    },
    {
      question: "Proč mají některá slovesa dva tvary?",
      answer: "Britská a americká angličtina se někdy liší: learnt a learned, dreamt a dreamed. Obojí je správně, proto jsou v tabulce oba tvary.",
    },
    {
      question: "Můžu se učit bez registrace?",
      answer: "Ano. Kartičky, test i tabulka fungují v prohlížeči bez účtu a bez omezení.",
    },
    {
      question: "Odkud jsou tvary a překlady?",
      answer: "Každý tvar i každý český význam se před zveřejněním ověřuje podle Wiktionary: význam musí patřit mezi české překlady slovesa na jeho anglické stránce Wiktionary. Zdroj je odkázaný pod tabulkou.",
    },
  ],
  relatedTitle: "Uč se dál",
  related: [
    {
      kind: "Nástroj zdarma",
      title: "Kartičky z tvých poznámek",
      text: "Vlož libovolný text a AI z něj udělá kartičky nebo kvíz.",
      go: "Otevřít nástroj",
      target: "generator",
    },
    {
      kind: "Aplikace",
      title: "Fluxo v telefonu",
      text: "Tvoje sady s připomínkami opakování s odstupem na iPhonu i Androidu.",
      go: "Stáhnout",
      target: "download",
    },
  ],
};
