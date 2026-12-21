import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readRelease } from "./release";

describe("release switches", () => {
  it("ship with deck and generator saves on", () => {
    assert.deepEqual(readRelease({}), { deckSaves: true, toolSaves: true });
    assert.deepEqual(readRelease({ DECK_SAVES: "", TOOL_SAVES: "" }), { deckSaves: true, toolSaves: true });
  });

  it("turn one feature off for a build without touching the other", () => {
    assert.deepEqual(readRelease({ DECK_SAVES: "off" }), { deckSaves: false, toolSaves: true });
    assert.deepEqual(readRelease({ TOOL_SAVES: "off" }), { deckSaves: true, toolSaves: false });
  });

  it("fail the build on a value that is neither on nor off", () => {
    assert.throws(() => readRelease({ DECK_SAVES: "true" }));
    assert.throws(() => readRelease({ TOOL_SAVES: "1" }));
  });
});
