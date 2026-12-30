import type { LocaleKey } from "@kit/config/site";
import { officialYears } from "@site/data/nmt-official";
import { NMT_SUBJECTS, SUBJECT_NAMES, type NmtSubject } from "@site/data/nmt-official/subjects";
import { officialPath, subjectContentUk, subjectPath } from "./nmt-subjects-uk";
import { toolPaths } from "./shared-uk";
import { localeConfig, siteLocales } from "@site/config/locales";
import { gradePageEntries } from "./grades/registry";

// Every tool and NMT page: all of them are indexed, linked from the site and listed in the
// sitemap with their priority. `cover` is the page's own OG image in public/assets/covers/
// (drawn at /og/<cover>/ in dev).
export type ToolPageEntry = { path: string; priority: string; cover: string; coverAlt: string };

export const NOTES_TO_FLASHCARDS_PATH = localeConfig.en.generator;

export const generatorPaths = Object.fromEntries(siteLocales.map((locale) => [locale, localeConfig[locale].generator])) as Record<
  LocaleKey,
  string
>;

// A deck page without its own cover shares its subject's: the alt describes that picture.
const officialCoverAlt = (subject: NmtSubject) => `НМТ ${SUBJECT_NAMES[subject].of}: офіційне завдання і ключ УЦОЯО`;

export const toolPages: ToolPageEntry[] = [
  { path: toolPaths.hub, priority: "0.8", cover: "tool-nmt", coverAlt: "НМТ-2027: лічильник днів і план підготовки у Fluxo" },
  { path: toolPaths.history, priority: "0.8", cover: "tool-nmt-history", coverAlt: "НМТ з історії України: дати, персоналії і тести" },
  { path: toolPaths.dates, priority: "0.8", cover: "tool-nmt-history-dates", coverAlt: "Картка 1648 з колоди дат з історії України для НМТ" },
  { path: toolPaths.tests, priority: "0.8", cover: "tool-nmt-history", coverAlt: "Тести НМТ з історії України по темах: пробний тест на 30 завдань" },
  { path: toolPaths.persons, priority: "0.7", cover: "tool-nmt-history-persons", coverAlt: "Картки персоналій з історії України для НМТ" },
  { path: toolPaths.stress, priority: "0.8", cover: "tool-nmt-stress", coverAlt: "Тренажер наголосів НМТ: кропива з наголосом на останньому складі" },
  { path: toolPaths.generator, priority: "0.7", cover: "tool-test-generator", coverAlt: "Генератор тестів з конспекту: конспект перетворюється на тест" },
  { path: toolPaths.formulas, priority: "0.7", cover: "tool-nmt", coverAlt: "Формули НМТ з математики: картки і тест у Fluxo" },
  { path: NOTES_TO_FLASHCARDS_PATH, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notes turned into flashcards in Fluxo" },
  { path: generatorPaths.de, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Notizen werden in Fluxo zu Karteikarten" },
  { path: generatorPaths.es, priority: "0.6", cover: "tool-notes-to-flashcards", coverAlt: "Apuntes convertidos en flashcards en Fluxo" },
  { path: generatorPaths.fr, priority: "0.6", cover: "tool-generator-fr", coverAlt: "Un cours transformé en fiches de révision dans Fluxo" },
  { path: generatorPaths.pl, priority: "0.6", cover: "tool-generator-pl", coverAlt: "Notatki zamienione w fiszki w aplikacji Fluxo" },
  { path: generatorPaths.cs, priority: "0.6", cover: "tool-generator-cs", coverAlt: "Kartičky na učení a kvíz vytvořené AI z poznámek o fotosyntéze" },
  { path: generatorPaths.nl, priority: "0.6", cover: "tool-generator-nl", coverAlt: "Flashcards en een quiz die AI in Fluxo maakt van notities over fotosynthese" },
  { path: generatorPaths.pt, priority: "0.6", cover: "tool-generator-pt", coverAlt: "Flashcards e um quiz que a IA cria no Fluxo a partir de notas sobre fotossíntese" },
  { path: generatorPaths.sv, priority: "0.6", cover: "tool-generator-sv", coverAlt: "Flashcards och ett quiz som AI skapar i Fluxo från anteckningar om fotosyntes" },
  { path: generatorPaths.nb, priority: "0.6", cover: "tool-generator-nb", coverAlt: "Flashcards og en quiz som KI lager i Fluxo av notater om fotosyntese" },
  { path: localeConfig.fr.englishVerbs, priority: "0.8", cover: "tool-verbs-fr", coverAlt: "Fiches des verbes irréguliers anglais avec traduction dans Fluxo" },
  { path: localeConfig.pl.englishVerbs, priority: "0.8", cover: "tool-verbs-pl", coverAlt: "Fiszki z angielskimi czasownikami nieregularnymi w aplikacji Fluxo" },
  { path: localeConfig.es.englishVerbs, priority: "0.8", cover: "tool-verbs-es", coverAlt: "Fichas de verbos irregulares en inglés con traducción en Fluxo" },
  { path: localeConfig.de.englishVerbs, priority: "0.8", cover: "tool-verbs-de", coverAlt: "Karteikarten zu unregelmäßigen Verben Englisch mit Übersetzung in Fluxo" },
  { path: localeConfig.cs.englishVerbs, priority: "0.8", cover: "tool-verbs-cs", coverAlt: "Kartičky s nepravidelnými anglickými slovesy a českým překladem ve Fluxo" },
  { path: localeConfig.nl.englishVerbs, priority: "0.8", cover: "tool-verbs-nl", coverAlt: "Flashcards met onregelmatige Engelse werkwoorden en Nederlandse vertaling in Fluxo" },
  { path: localeConfig.pt.englishVerbs, priority: "0.8", cover: "tool-verbs-pt", coverAlt: "Flashcards com verbos irregulares em inglês e tradução em português no Fluxo" },
  { path: localeConfig.sv.englishVerbs, priority: "0.8", cover: "tool-verbs-sv", coverAlt: "Flashcards med oregelbundna verb på engelska och svensk översättning i Fluxo" },
  { path: localeConfig.nb.englishVerbs, priority: "0.8", cover: "tool-verbs-nb", coverAlt: "Flashcards med engelske uregelrette verb og norsk oversettelse i Fluxo" },
  { path: localeConfig.de.englishWords, priority: "0.8", cover: "tool-words-de", coverAlt: "Karteikarten mit englischen Wörtern, Übersetzung und Aussprache in Fluxo" },
  { path: localeConfig.pl.englishWords, priority: "0.8", cover: "tool-words-pl", coverAlt: "Fiszki z angielskimi słówkami, tłumaczeniem i wymową w Fluxo" },
  { path: localeConfig.es.englishWords, priority: "0.8", cover: "tool-words-es", coverAlt: "Fichas de palabras en inglés con traducción y pronunciación en Fluxo" },
  { path: localeConfig.sv.englishWords, priority: "0.8", cover: "tool-words-sv", coverAlt: "Flashcards med engelska ord, översättning och uttal i Fluxo" },
  { path: localeConfig.fr.englishWords, priority: "0.8", cover: "tool-words-fr", coverAlt: "Flashcards de mots anglais avec traduction et prononciation dans Fluxo" },
  { path: localeConfig.pt.englishWords, priority: "0.8", cover: "tool-words-pt", coverAlt: "Flashcards com palavras em inglês, tradução e pronúncia no Fluxo" },
  { path: localeConfig.cs.englishWords, priority: "0.8", cover: "tool-words-cs", coverAlt: "Kartičky s\u00a0anglickými slovíčky, překladem a výslovností ve Fluxo" },
  { path: localeConfig.nl.englishWords, priority: "0.8", cover: "tool-words-nl", coverAlt: "Flashcards met Engelse woordjes, vertaling en uitspraak in Fluxo" },
  ...gradePageEntries.map(({ path, priority, cover, coverAlt }) => ({ path, priority, cover, coverAlt })),
  { path: toolPaths.englishVerbs, priority: "0.8", cover: "tool-nmt-english", coverAlt: officialCoverAlt("english") },
  { path: toolPaths.germanVerbs, priority: "0.7", cover: "tool-nmt-german", coverAlt: officialCoverAlt("german") },
  { path: toolPaths.frenchVerbs, priority: "0.7", cover: "tool-nmt-french", coverAlt: officialCoverAlt("french") },
  { path: toolPaths.physicsUnits, priority: "0.7", cover: "tool-nmt-physics", coverAlt: officialCoverAlt("physics") },
  { path: toolPaths.chemistryNames, priority: "0.7", cover: "tool-nmt-chemistry", coverAlt: officialCoverAlt("chemistry") },
  { path: toolPaths.geographyNomenclature, priority: "0.7", cover: "tool-nmt-geography", coverAlt: officialCoverAlt("geography") },
  { path: toolPaths.literatureWorks, priority: "0.8", cover: "tool-nmt-literature", coverAlt: officialCoverAlt("literature") },
  { path: toolPaths.spanishVerbs, priority: "0.7", cover: "tool-nmt-spanish", coverAlt: officialCoverAlt("spanish") },
  { path: toolPaths.chemistryElements, priority: "0.7", cover: "tool-nmt-chemistry", coverAlt: officialCoverAlt("chemistry") },
  { path: toolPaths.biologyCell, priority: "0.7", cover: "tool-nmt-biology", coverAlt: officialCoverAlt("biology") },
  { path: toolPaths.biologyVitamins, priority: "0.7", cover: "tool-nmt-biology", coverAlt: officialCoverAlt("biology") },
  { path: toolPaths.biologyScientists, priority: "0.7", cover: "tool-nmt-biology", coverAlt: officialCoverAlt("biology") },
  { path: toolPaths.biologyAnimals, priority: "0.7", cover: "tool-nmt-biology", coverAlt: officialCoverAlt("biology") },
  { path: toolPaths.geographyCapitals, priority: "0.7", cover: "tool-nmt-geography", coverAlt: officialCoverAlt("geography") },
  { path: toolPaths.geographyOblasts, priority: "0.7", cover: "tool-nmt-geography", coverAlt: officialCoverAlt("geography") },
  { path: toolPaths.physicsConstants, priority: "0.7", cover: "tool-nmt-physics", coverAlt: officialCoverAlt("physics") },
  { path: toolPaths.physicsInstruments, priority: "0.7", cover: "tool-nmt-physics", coverAlt: officialCoverAlt("physics") },
  { path: toolPaths.physicsScientists, priority: "0.7", cover: "tool-nmt-physics", coverAlt: officialCoverAlt("physics") },
  { path: toolPaths.mathTrigonometry, priority: "0.7", cover: "tool-nmt-math", coverAlt: officialCoverAlt("math") },
  { path: toolPaths.englishForms, priority: "0.7", cover: "tool-nmt-english", coverAlt: officialCoverAlt("english") },
  { path: toolPaths.germanArticles, priority: "0.7", cover: "tool-nmt-german", coverAlt: officialCoverAlt("german") },
  { path: toolPaths.frenchGender, priority: "0.7", cover: "tool-nmt-french", coverAlt: officialCoverAlt("french") },
  { path: toolPaths.spanishGender, priority: "0.7", cover: "tool-nmt-spanish", coverAlt: officialCoverAlt("spanish") },
  { path: toolPaths.ukrainianGender, priority: "0.7", cover: "tool-nmt-ukrainian", coverAlt: officialCoverAlt("ukrainian") },
  { path: toolPaths.literatureCharacters, priority: "0.7", cover: "tool-nmt-literature", coverAlt: officialCoverAlt("literature") },
  { path: toolPaths.historyMonuments, priority: "0.7", cover: "tool-nmt-history", coverAlt: "НМТ з історії України: дати, персоналії, пам'ятки і тести" },
  ...NMT_SUBJECTS.filter((subject) => subject !== "history").map((subject) => ({
    path: subjectPath(subject),
    priority: "0.8",
    cover: subjectContentUk[subject].cover,
    coverAlt: officialCoverAlt(subject),
  })),
  ...NMT_SUBJECTS.flatMap((subject) =>
    officialYears(subject).map((year) => ({
      path: officialPath(subject, year),
      priority: "0.7",
      cover: subjectContentUk[subject].cover,
      coverAlt: `НМТ-${year} ${SUBJECT_NAMES[subject].of}: офіційні завдання з відповідями`,
    })),
  ),
];

export const toolPage = (path: string): ToolPageEntry | undefined => toolPages.find((page) => page.path === path);
