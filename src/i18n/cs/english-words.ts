import { localeConfig } from "@site/config/locales";
import type { StudyDeckContent } from "@site/data/tools/study-decks/types";

export const englishWords: StudyDeckContent = {
  locale: "cs",
  group: "englishWords",
  deck: "englishWordsCs",
  path: localeConfig.cs.englishWords,
  updated: "2026-12-26",
  subjectName: "Angličtina",
  cardKind: "word",
  metaTitle: "Anglická slovíčka: 200 slov podle témat, kartičky a test",
  metaDescription: "Anglická slovíčka podle témat: 200 slov od A1 po B2 s překladem a výslovností. Tabulka, kartičky a test s 20 otázkami. Zdarma a bez registrace.",
  breadcrumb: "Anglická slovíčka",
  eyebrow: "Angličtina · Kartičky zdarma",
  titleHtml: "Anglická slovíčka: <em>200 slov s kartičkami a testem</em>",
  lead: "Slovíčka z deseti témat z běžného života od A1 po B2, každé s překladem, výslovností a úrovní. Uč se je s kartičkami, ověř se v testu a kterékoli slovo si najdi v tabulce.",
  facts: ["200 slov, 10 témat", "Úrovně A1–B2", "Zdarma, bez registrace"],
  primaryCta: "Spustit test z 20 slovíček",
  secondaryCta: "Kartičky z tvých poznámek",
  ask: { card: "Co to znamená?", which: "Co znamená slovo {x}?", what: "Jak se anglicky řekne „{x}“?" },
  table: {
    title: "Anglická slovíčka podle témat s překladem",
    text: "Každé téma začíná lehkými slovy (A1) a končí těžšími. V posledním sloupci najdeš britskou výslovnost a úroveň. Když do vyhledávání napíšeš úroveň, třeba B1, uvidíš jen slova z ní.",
    columns: ["Anglicky", "Překlad", "Výslovnost a úroveň"],
    searchLabel: "Najít slovíčko",
    searchPlaceholder: "Napiš slovo nebo úroveň: kitchen, B1…",
    searchEmpty: "Žádné slovo neodpovídá „{x}“.",
    keyStyle: "word",
  },
  test: {
    title: "Anglická slovíčka: test a procvičování",
    text: "Pokaždé nová sada 20 otázek v obou směrech: z angličtiny i do angličtiny. Špatné možnosti jsou ze stejného tématu, takže hádání nepomůže.",
    quizTitle: "Test · anglická slovíčka",
  },
  save: {
    eyebrow: "Funguje i s tvým vlastním seznamem slovíček",
    title: "Slovíčka, která pořád zapomínáš, <em>se ti vracejí častěji</em>",
    text: "Vlož slovíčka z lekce, kterou právě probíráte, a za půl minuty máš test a kartičky. Ulož je do Fluxo: připomene ti opakování těsně předtím, než by ti vypadla z hlavy.",
    cta: "Vytvořit kartičky z mých poznámek",
  },
  tips: {
    title: "Jak se učit anglická slovíčka, aby zůstala v hlavě",
    text: "Čtyři návyky, které fungují s Fluxo i bez něj.",
    items: [
      {
        title: "Ber témata po jednom",
        text: "Dvacet slov z kuchyně nebo z letiště drží pohromadě líp než dvacet náhodných. Vyber si téma nad kartičkou a zůstaň u něj den nebo dva.",
      },
      {
        title: "Zkoušej se z češtiny do angličtiny",
        text: "Poznat slovo je ta lehčí polovina. Podívej se na překlad a řekni anglické slovo dřív, než si ho zkontroluješ: právě tenhle směr potřebuješ, když mluvíš a píšeš.",
      },
      {
        title: "Říkej slova nahlas",
        text: "Slova jako cupboard, knife nebo island se čtou jinak, než se píšou. Řekni je jednou s výslovností před očima a nenaučíš se je špatně.",
      },
      {
        title: "Vrať se po pár dnech",
        text: "Test hned po čtení prověří krátkodobou paměť. Stejný test za tři až šest dní ukáže, která slovíčka opravdu umíš.",
      },
    ],
  },
  faqTitle: "Otázky k anglickým slovíčkům",
  faq: [
    {
      question: "Kolik anglických slov patří do úrovní A1, A2, B1 a B2?",
      answer: "Jediný oficiální seznam neexistuje. CEFR-J Vocabulary Profile, ze kterého vychází tato stránka, řadí do úrovně A1 asi 1 160 slov, do A2 1 410, do B1 2 450 a do B2 2 780. Zdejších 200 slov je výběr z deseti témat z běžného života, ne celý seznam.",
    },
    {
      question: "Odkud jsou úrovně, překlady a výslovnost?",
      answer: "Úroveň je ta, kterou slovu přiřazuje CEFR-J Vocabulary Profile z Tokijské univerzity cizích studií. Každý překlad je doložený anglickou verzí Wiktionary: český výraz je buď mezi překlady anglického slova, nebo ho jeho vlastní heslo tamtéž vysvětluje právě daným anglickým slovem. Výslovnost pochází ze stejného zdroje a v celé tabulce je zapsaná jednotně.",
    },
    {
      question: "Jak se čte zápis výslovnosti?",
      answer: "Je to mezinárodní fonetická abeceda pro britskou angličtinu. Značka ˈ stojí před přízvučnou slabikou, ː prodlužuje samohlásku a hlásku v závorce lze vynechat: garden /ˈɡɑːd(ə)n/.",
    },
    {
      question: "Můžu se učit bez registrace?",
      answer: "Ano. Kartičky, test i tabulka fungují v prohlížeči bez účtu a bez omezení. Přihlašuješ se jen tehdy, když si chceš sadu uložit do Fluxo.",
    },
  ],
  relatedTitle: "Uč se dál",
  related: [
    {
      kind: "Kartičky zdarma",
      title: "Nepravidelná slovesa angličtina",
      text: "102 sloves se třemi tvary a překladem, kartičky a test.",
      go: "Otevřít slovesa",
      target: "englishVerbs",
    },
    {
      kind: "Nástroj zdarma",
      title: "Kartičky z tvých poznámek",
      text: "Vlož libovolný text a AI z něj udělá kartičky nebo test.",
      go: "Otevřít nástroj",
      target: "generator",
    },
    {
      kind: "Aplikace",
      title: "Fluxo v telefonu",
      text: "Tvoje sady s připomínkami opakování s odstupem na iPhonu i Androidu.",
      go: "Stáhnout",
      target: "download",
    },
  ],
};
