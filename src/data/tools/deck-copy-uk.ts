import type { DeckPracticeCopy } from "@site/lib/tools/deck-practice";

// The words of the deck cards and the deck test. `{x}` is where the item goes.
export const deckCopyUk: DeckPracticeCopy = {
  cardHint: "Натисни, щоб перевірити",
  cardPrompt: {
    date: "Що сталося?",
    person: "Хто це?",
    stress: "Де наголос?",
    formula: "Як записати?",
    verb: "Які форми?",
    pair: "Яка відповідь?",
  },
  dateWhat: "Яка подія відповідає даті {x}?",
  dateWhen: "Коли це було: {x}?",
  personWho: "Про кого це: {x}?",
  personWhat: "Чим відома постать — {x}?",
  formulaWhich: "{x}: яка формула правильна?",
  formulaWhat: "Що записано формулою {x}?",
  stressWhere: "Де правильний наголос?",
  correctIs: "Правильно:",
  othersAre: "Інші варіанти:",
  both: "і",
  onSheet: "є в довідці НМТ",
  sheetHint: "у довідці НМТ",
};
