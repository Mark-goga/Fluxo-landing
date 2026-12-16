import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DECK_SAVES_RELEASED, deckSavesOn, savableSet } from "./deck-saves";

const SET = { setId: "01a279b5-2295-732c-839e-93d69485b7a5", version: 2 };

describe("deck saves before the app release", () => {
  it("are off in the shipped site until the release that brings /claim/set", () => {
    assert.equal(DECK_SAVES_RELEASED, false);
    assert.equal(deckSavesOn({}), false);
  });

  it("turn on for one build with DECK_SAVES=on, and only with that value", () => {
    assert.equal(deckSavesOn({ DECK_SAVES: "on" }), true);
    assert.equal(deckSavesOn({ DECK_SAVES: "true" }), false);
    assert.equal(deckSavesOn({ DECK_SAVES: "" }), false);
  });

  it("stay on after the release whatever the build env says", () => {
    assert.equal(deckSavesOn({}, true), true);
    assert.equal(deckSavesOn({ DECK_SAVES: "off" }, true), true);
  });
});

describe("savableSet", () => {
  it("hides a published deck's set while saves are off, so the page offers practice and the generator", () => {
    assert.equal(savableSet(SET, false), null);
  });

  it("keeps the set once saves are on, and a deck with no set stays without one", () => {
    assert.deepEqual(savableSet(SET, true), SET);
    assert.equal(savableSet(null, true), null);
  });
});
