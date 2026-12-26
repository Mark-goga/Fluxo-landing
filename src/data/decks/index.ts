import { deckSchema } from "./deck-schema";
import historyDates from "./nmt-history-dates.json";
import historyPersons from "./nmt-history-persons.json";
import mathFormulas from "./nmt-math-formulas.json";
import ukrainianStress from "./nmt-ukrainian-stress.json";
import englishVerbs from "./nmt-english-verbs.json";
import germanVerbs from "./nmt-german-verbs.json";
import frenchVerbs from "./nmt-french-participles.json";
import spanishVerbs from "./nmt-spanish-participles.json";
import physicsUnits from "./nmt-physics-units.json";
import chemistryNames from "./nmt-chemistry-names.json";
import literatureWorks from "./nmt-literature-works.json";
import geographyNomenclature from "./nmt-geography-nomenclature.json";
import chemistryElements from "./nmt-chemistry-elements.json";
import biologyCell from "./nmt-biology-cell.json";
import biologyVitamins from "./nmt-biology-vitamins-hormones.json";
import biologyScientists from "./nmt-biology-scientists.json";
import biologyAnimals from "./nmt-biology-animal-classes.json";
import geographyCapitals from "./nmt-geography-capitals.json";
import geographyOblasts from "./nmt-geography-oblasts.json";
import physicsConstants from "./nmt-physics-constants.json";
import physicsInstruments from "./nmt-physics-instruments.json";
import physicsScientists from "./nmt-physics-scientists.json";
import mathTrigonometry from "./nmt-math-trigonometry.json";
import englishForms from "./nmt-english-forms.json";
import germanArticles from "./nmt-german-articles.json";
import frenchGender from "./nmt-french-gender.json";
import spanishGender from "./nmt-spanish-gender.json";
import ukrainianGender from "./nmt-ukrainian-gender.json";
import literatureCharacters from "./nmt-literature-characters.json";
import historyMonuments from "./nmt-history-monuments.json";
import englishVerbsFr from "./english-irregular-verbs-fr.json";
import englishVerbsPl from "./english-irregular-verbs-pl.json";
import englishVerbsEs from "./english-irregular-verbs-es.json";
import englishVerbsDe from "./english-irregular-verbs-de.json";
import englishVerbsCs from "./english-irregular-verbs-cs.json";
import englishVerbsNl from "./english-irregular-verbs-nl.json";
import englishVerbsPt from "./english-irregular-verbs-pt.json";
import englishVerbsSv from "./english-irregular-verbs-sv.json";
import englishVerbsNb from "./english-irregular-verbs-nb.json";
import englishWordsCs from "./english-words-cs.json";
import englishWordsDe from "./english-words-de.json";
import englishWordsEs from "./english-words-es.json";
import englishWordsFr from "./english-words-fr.json";
import englishWordsNl from "./english-words-nl.json";
import englishWordsPl from "./english-words-pl.json";
import englishWordsPt from "./english-words-pt.json";
import englishWordsSv from "./english-words-sv.json";

// Every deck is checked against the schema when the site builds, so a broken data file
// fails the build instead of a page.
export const decks = {
  dates: deckSchema.parse(historyDates),
  persons: deckSchema.parse(historyPersons),
  stress: deckSchema.parse(ukrainianStress),
  formulas: deckSchema.parse(mathFormulas),
  englishVerbs: deckSchema.parse(englishVerbs),
  germanVerbs: deckSchema.parse(germanVerbs),
  frenchVerbs: deckSchema.parse(frenchVerbs),
  spanishVerbs: deckSchema.parse(spanishVerbs),
  physicsUnits: deckSchema.parse(physicsUnits),
  chemistryNames: deckSchema.parse(chemistryNames),
  literatureWorks: deckSchema.parse(literatureWorks),
  geographyNomenclature: deckSchema.parse(geographyNomenclature),
  chemistryElements: deckSchema.parse(chemistryElements),
  biologyCell: deckSchema.parse(biologyCell),
  biologyVitamins: deckSchema.parse(biologyVitamins),
  biologyScientists: deckSchema.parse(biologyScientists),
  biologyAnimals: deckSchema.parse(biologyAnimals),
  geographyCapitals: deckSchema.parse(geographyCapitals),
  geographyOblasts: deckSchema.parse(geographyOblasts),
  physicsConstants: deckSchema.parse(physicsConstants),
  physicsInstruments: deckSchema.parse(physicsInstruments),
  physicsScientists: deckSchema.parse(physicsScientists),
  mathTrigonometry: deckSchema.parse(mathTrigonometry),
  englishForms: deckSchema.parse(englishForms),
  germanArticles: deckSchema.parse(germanArticles),
  frenchGender: deckSchema.parse(frenchGender),
  spanishGender: deckSchema.parse(spanishGender),
  ukrainianGender: deckSchema.parse(ukrainianGender),
  literatureCharacters: deckSchema.parse(literatureCharacters),
  historyMonuments: deckSchema.parse(historyMonuments),
  englishVerbsFr: deckSchema.parse(englishVerbsFr),
  englishVerbsPl: deckSchema.parse(englishVerbsPl),
  englishVerbsEs: deckSchema.parse(englishVerbsEs),
  englishVerbsDe: deckSchema.parse(englishVerbsDe),
  englishVerbsCs: deckSchema.parse(englishVerbsCs),
  englishVerbsNl: deckSchema.parse(englishVerbsNl),
  englishVerbsPt: deckSchema.parse(englishVerbsPt),
  englishVerbsSv: deckSchema.parse(englishVerbsSv),
  englishVerbsNb: deckSchema.parse(englishVerbsNb),
  englishWordsCs: deckSchema.parse(englishWordsCs),
  englishWordsDe: deckSchema.parse(englishWordsDe),
  englishWordsEs: deckSchema.parse(englishWordsEs),
  englishWordsFr: deckSchema.parse(englishWordsFr),
  englishWordsNl: deckSchema.parse(englishWordsNl),
  englishWordsPl: deckSchema.parse(englishWordsPl),
  englishWordsPt: deckSchema.parse(englishWordsPt),
  englishWordsSv: deckSchema.parse(englishWordsSv),
} as const;

export type DeckId = keyof typeof decks;

// Decks shown outside the NMT, on a site language's own deck pages (src/data/tools/study-decks).
export type StudyDeckId = "englishWordsCs" | "englishWordsDe" | "englishWordsEs" | "englishWordsFr" | "englishWordsNl" | "englishWordsPl" | "englishWordsPt" | "englishWordsSv" | "englishVerbsFr" | "englishVerbsPl" | "englishVerbsEs" | "englishVerbsDe" | "englishVerbsCs" | "englishVerbsNl" | "englishVerbsPt" | "englishVerbsSv" | "englishVerbsNb";

export type NmtDeckId = Exclude<DeckId, StudyDeckId>;
