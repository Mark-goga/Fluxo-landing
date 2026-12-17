import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { searchKey } from "./table-search";

describe("searchKey", () => {
  it("finds a French word typed without accents", () => {
    assert.ok(searchKey("écrire, rédiger").includes(searchKey("ecrire")));
    assert.ok(searchKey("Être allongé").includes(searchKey("etre allonge")));
  });

  it("finds a Polish word typed without diacritics, ł included", () => {
    assert.ok(searchKey("żółty").includes(searchKey("zolty")));
    assert.ok(searchKey("Łamać, łamać się").includes(searchKey("lamac")));
  });

  it("ignores case and the spaces around the query", () => {
    assert.equal(searchKey("  Went — Gone "), "went — gone");
  });
});
