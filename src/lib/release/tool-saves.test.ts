import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { TOOL_SAVES_RELEASED, toolSavesOn } from "./tool-saves";

describe("generator saves while the save moves to the catalog flow", () => {
  it("are off in the shipped site", () => {
    assert.equal(TOOL_SAVES_RELEASED, false);
    assert.equal(toolSavesOn({}), false);
  });

  it("turn on for one build with TOOL_SAVES=on, and only with that value", () => {
    assert.equal(toolSavesOn({ TOOL_SAVES: "on" }), true);
    assert.equal(toolSavesOn({ TOOL_SAVES: "true" }), false);
    assert.equal(toolSavesOn({ DECK_SAVES: "on" }), false);
  });

  it("stay on once released whatever the build env says", () => {
    assert.equal(toolSavesOn({ TOOL_SAVES: "off" }, true), true);
  });
});
