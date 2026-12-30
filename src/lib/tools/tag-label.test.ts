import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { tagParts, usedLabel } from "./tag-label";

describe("tag labels", () => {
  it("splits a kind into its tags", () => {
    assert.deepEqual(tagParts("Колода · Історія"), ["Колода", "Історія"]);
  });

  it("fills the used generations in any word order", () => {
    assert.equal(usedLabel("{used}/{limit} використано", 1, 3), "1/3 використано");
    assert.equal(usedLabel("Wykorzystano {used}/{limit}", 0, 3), "Wykorzystano 0/3");
  });
});
