import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { deckItems, deckSchema, type Deck } from "../../data/decks/deck-schema";
import files from "../../data/tools/deck-list-files.json";
import { literatureWorksDeck } from "../../data/tools/deck-science";
import { ukrainianStressDeck } from "../../data/tools/deck-ukrainian-stress";
import { deckList } from "./deck-list";

const read = (name: string): Deck => deckSchema.parse(JSON.parse(readFileSync(join(import.meta.dirname, "../../data/decks", name), "utf8")));
const stress = read("nmt-ukrainian-stress.json");
const works = read("nmt-literature-works.json");
const textOf = (html: string) => html.replace(/<[^>]+>/g, "");
const entriesOf = (deck: Deck) => deckList(deck, "і").flatMap((group) => group.entries);

describe("the whole list of a deck", () => {
  it("holds every item once, and the text above it names their number", () => {
    assert.equal(entriesOf(stress).length, deckItems(stress).length);
    assert.equal(entriesOf(works).length, deckItems(works).length);
    assert.match(ukrainianStressDeck.list?.text ?? "", new RegExp(`^${deckItems(stress).length} `));
    assert.match(literatureWorksDeck.list?.text ?? "", new RegExp(`^${deckItems(works).length} `));
  });

  it("puts stress words in alphabetical order under one heading a letter", () => {
    const groups = deckList(stress, "і");
    const letters = groups.map((group) => group.title);
    assert.equal(new Set(letters).size, letters.length);
    assert.deepEqual(letters, [...letters].sort(new Intl.Collator("uk").compare));
    groups.forEach((group) => group.entries.forEach((entry) => assert.equal(textOf(entry.main).charAt(0).toUpperCase(), group.title)));
  });

  it("marks one stress, or both where the list allows two, and keeps the meaning of a homograph", () => {
    const entries = entriesOf(stress);
    const marks = (text: string) => entries.find((entry) => textOf(entry.main) === text)?.main.match(/class="acc"/g)?.length;
    assert.equal(marks("агрономія"), 1);
    assert.equal(marks("помилка і помилка"), 2);
    assert.deepEqual(
      entries.filter((entry) => textOf(entry.main) === "вигода").map((entry) => entry.note).sort(),
      ["(зручність)", "(користь)"],
    );
  });

  it("joins the parts of one period", () => {
    assert.deepEqual(
      deckList(works, "і").map((group) => [group.title, group.entries.length]),
      [
        ["Усна народна творчість і давня література", 11],
        ["Література кінця XVIII — початку XX ст.", 14],
        ["Література XX ст.", 34],
        ["Твори письменників-емігрантів", 2],
      ],
    );
  });

  it("has a PDF for every recorded list", () => {
    assert.ok(Object.keys(files).length >= 2);
    Object.keys(files).forEach((file) => assert.ok(existsSync(join("public/assets/lists", file)), file));
  });
});
