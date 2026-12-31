import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { deckItems, deckSchema } from "../../data/decks/deck-schema";
import { nounGenderCopyUk, nounGroupsUk } from "../../data/tools/noun-gender-uk";
import { nounAnchor, nounAnswers } from "./noun-gender";
import { findNouns } from "./noun-gender-lookup";

const deck = deckSchema.parse(JSON.parse(readFileSync(join(import.meta.dirname, "../../data/decks/nmt-ukrainian-gender.json"), "utf8")));
const genderOf = new Map(deckItems(deck).map((item) => [item.front, item.back]));
const entries = nounGroupsUk.flatMap((group) => group.words);
const words = entries.map((entry) => entry.word);

describe("answers about the gender of a noun", () => {
  it("answer every word of the deck once, each with its own anchor", () => {
    assert.deepEqual([...words].sort(), [...genderOf.keys()].sort());
    assert.equal(new Set(words.map(nounAnchor)).size, words.length);
    words.forEach((word) => assert.match(nounAnchor(word), /^slovo-[a-z]+$/));
  });

  it("show the deck's gender by the adjective and by the genitive", () => {
    const adjective: Record<string, RegExp> = { "чоловічий рід": /[иі]й$/, "жіночий рід": /[ая]$/, "середній рід": /[еє]$/ };
    entries.forEach(({ word, phrase, genitive }) => {
      const gender = genderOf.get(word) ?? "";
      const [sign, noun, ...rest] = phrase.split(" ");
      assert.equal(noun, word);
      assert.equal(rest.length, 0);
      assert.match(sign, adjective[gender], phrase);
      if (genitive) assert.match(genitive, gender === "жіночий рід" ? /і$/ : /[уюая]$/, word);
    });
  });

  it("read as a sentence", () => {
    const answers = nounAnswers(deck, nounGroupsUk, nounGenderCopyUk).flatMap((group) => group.answers);
    assert.equal(answers.find((answer) => answer.word === "кашне")?.sentence, "Кашне — іменник середнього роду: тепле кашне.");
  });

  it("find the word inside a question, by its start, and say when there is none", () => {
    assert.deepEqual(findNouns("Кенгуру який рід", words), ["кенгуру"]);
    assert.deepEqual(findNouns("далекий путь чи далека путь", words), ["путь"]);
    assert.deepEqual(findNouns("ка", words), ["какаду", "кашне", "кафе"]);
    assert.deepEqual(findNouns("собака", words), []);
    assert.deepEqual(findNouns("  ", words), []);
    nounGenderCopyUk.popular.forEach((word) => assert.deepEqual(findNouns(word, words), [word]));
  });
});
