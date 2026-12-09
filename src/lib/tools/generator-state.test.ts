import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkInput, claimPath, claimUrl, PRACTICE_MIN_LETTERS, requestFor } from "./generator-state";

const enough = "Фотосинтез іде в хлоропластах і дає глюкозу та кисень.";
const MAX = 6000;

describe("checkInput", () => {
  it("needs enough letters, not enough spaces", () => {
    assert.equal(checkInput("", MAX).ready, false);
    assert.equal(checkInput(" ".repeat(500), MAX).tooShort, true);
    assert.equal(checkInput("a".repeat(PRACTICE_MIN_LETTERS - 1), MAX).tooShort, true);
    assert.equal(checkInput("a".repeat(PRACTICE_MIN_LETTERS), MAX).ready, true);
  });

  it("refuses a text over the limit", () => {
    const check = checkInput("a".repeat(MAX + 1), MAX);
    assert.deepEqual(check, { tooShort: false, tooLong: true, ready: false });
    assert.equal(checkInput("a".repeat(MAX), MAX).ready, true);
  });
});

describe("requestFor", () => {
  it("sends the text in the box now", () => {
    assert.deepEqual(requestFor("flashcards", enough, MAX), { kind: "flashcards", text: enough });
  });

  it("sends nothing once the box was cleared, whatever was generated before", () => {
    assert.equal(requestFor("flashcards", "", MAX), null);
    assert.equal(requestFor("quiz", "   \n ", MAX), null);
    assert.equal(requestFor("quiz", "коротко", MAX), null);
  });
});

describe("claimPath", () => {
  it("leads to the web app's claim screen with the page as the campaign", () => {
    assert.equal(
      claimPath("019fae01-6f2c-7a51-9c0e-3f4d5a6b7c8d", "uk/henerator-testiv"),
      "/claim/019fae01-6f2c-7a51-9c0e-3f4d5a6b7c8d?utm_source=fluxo.today&utm_medium=tool&utm_campaign=uk-henerator-testiv",
    );
  });

  it("stays a path inside the web app for any draft id", () => {
    assert.ok(claimPath("../../x", "p").startsWith("/claim/..%2F..%2Fx?"));
    assert.equal(new URL(claimUrl("https://app.fluxo.today", "d1", "p")).origin, "https://app.fluxo.today");
  });
});
