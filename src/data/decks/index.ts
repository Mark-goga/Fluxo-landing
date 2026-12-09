import { deckSchema } from "./deck-schema";
import historyDates from "./nmt-history-dates.json";
import historyPersons from "./nmt-history-persons.json";
import mathFormulas from "./nmt-math-formulas.json";
import ukrainianStress from "./nmt-ukrainian-stress.json";

// Every deck is checked against the schema when the site builds, so a broken data file
// fails the build instead of a page.
export const decks = {
  dates: deckSchema.parse(historyDates),
  persons: deckSchema.parse(historyPersons),
  stress: deckSchema.parse(ukrainianStress),
  formulas: deckSchema.parse(mathFormulas),
} as const;

export type DeckId = keyof typeof decks;
