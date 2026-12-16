// Saving a whole NMT deck into Fluxo opens the web app's /claim/set/<id>, a screen the released
// app does not have yet: it ships with the next Fluxo release. Until then a deck page offers
// what a deck with no catalog set offers (practice here and the generator, whose saves the
// released app already takes) and stays a plain page for search engines to index.
//
// At the release that ships /claim/set, set DECK_SAVES_RELEASED to true. DECK_SAVES=on turns
// the saves on for one build, which is how the stand (pnpm stand:fluxo) runs the whole flow.
export const DECK_SAVES_RELEASED = false;

export const deckSavesOn = (env: Readonly<Record<string, string | undefined>>, released: boolean = DECK_SAVES_RELEASED): boolean =>
  released || env.DECK_SAVES === "on";

/** The catalog set a deck page saves into, or null while deck saves are off. */
export const savableSet = <Set>(set: Set | null, savesOn: boolean): Set | null => (savesOn ? set : null);
