import type { StudyDeckContent, StudyLocale } from "./types";

// Deck pages outside the NMT live in each language's own flashcards section, named with the
// word people search for: /fr/fiches/…, /pl/fiszki/…. A slug names the subject and the language
// it is about, so the next deck of the section never collides with it.
export const studyDeckPaths = {
  englishVerbs: {
    fr: "/fr/fiches/verbes-irreguliers-anglais/",
    pl: "/pl/fiszki/czasowniki-nieregularne-angielski/",
  },
} as const satisfies Record<StudyDeckContent["group"], Record<StudyLocale, string>>;
