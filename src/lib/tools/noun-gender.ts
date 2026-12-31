// Answers to "якого роду слово…": the page draws them from the deck and the rules, the search field
// at the top (noun-gender-lookup.ts) picks one by what the visitor typed.
import type { Deck } from "@site/data/decks/deck-schema";
import { deckItems } from "@site/data/decks/deck-schema";

export type NounGroup = {
  key: string;
  title: string;
  rule: string;
  words: { word: string; phrase: string; genitive?: string; note?: string }[];
};

export type NounAnswer = { word: string; id: string; sentence: string; note?: string };
export type NounAnswerGroup = { key: string; title: string; rule: string; answers: NounAnswer[] };

// The official romanization (Cabinet of Ministers resolution 55, 2010); "зг" does not occur in the deck.
const LATIN: Record<string, string> = Object.fromEntries(
  "а:a б:b в:v г:h ґ:g д:d е:e є:ie ж:zh з:z и:y і:i ї:i й:i к:k л:l м:m н:n о:o п:p р:r с:s т:t у:u ф:f х:kh ц:ts ч:ch ш:sh щ:shch ь: ю:iu я:ia"
    .split(" ")
    .map((pair) => pair.split(":")),
);

export const nounAnchor = (word: string) => `slovo-${[...word].map((letter) => LATIN[letter] ?? letter).join("")}`;

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

export const nounAnswers = (deck: Deck, groups: NounGroup[], copy: { sentence: string; genitive: string; genders: Record<string, string> }): NounAnswerGroup[] => {
  const genderOf = new Map(deckItems(deck).map((item) => [item.front, copy.genders[item.back]]));
  return groups.map(({ key, title, rule, words }) => ({
    key,
    title,
    rule,
    answers: words.map(({ word, phrase, genitive, note }) => {
      const gender = genderOf.get(word);
      if (!gender) throw new Error(`${word} is not in the deck ${deck.slug}`);
      const sentence = copy.sentence.replace("{word}", capital(word)).replace("{gender}", gender).replace("{phrase}", phrase);
      const details = [genitive && copy.genitive.replace("{x}", genitive), note].filter(Boolean).join(" ");
      return { word, id: nounAnchor(word), sentence, ...(details ? { note: details } : {}) };
    }),
  }));
};
