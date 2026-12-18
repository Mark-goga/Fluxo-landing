// Saving a generator result into Fluxo (the web app's /claim/<draftId>) is off while that save
// moves to the shared catalog flow (plans/catalog-unification in the monorepo, phase 0). The
// generator itself keeps working: the visitor still gets and practises the quiz or the cards.
// TOOL_SAVES=on turns the save back on for one build.
export const TOOL_SAVES_RELEASED = false;

export const toolSavesOn = (env: Readonly<Record<string, string | undefined>>, released: boolean = TOOL_SAVES_RELEASED): boolean =>
  released || env.TOOL_SAVES === "on";
