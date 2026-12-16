import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { appPathSchema } from "@kit/lib/web-app-auth";
import { saveEntry } from "@site/lib/claim-link";
import { claimPath } from "@site/lib/tools/generator-state";
import { claimSetPath, claimSetUrl } from "./claim-set";

const SET = "01a279b5-2295-732c-839e-93d69485b7a5";

describe("claimSetPath", () => {
  it("opens the set claim screen at the version the page was built with, with the page's campaign", () => {
    const path = claimSetPath(SET, 3, "/uk/nmt/anhliiska-mova/nepravylni-diieslova/");
    const url = new URL(path, "https://app.fluxo.today");
    assert.equal(url.pathname, `/claim/set/${SET}`);
    assert.equal(url.searchParams.get("v"), "3");
    assert.equal(url.searchParams.get("utm_source"), "fluxo.today");
    assert.equal(url.searchParams.get("utm_medium"), "deck");
    assert.equal(url.searchParams.get("utm_campaign"), "uk-nmt-anhliiska-mova-nepravylni-diieslova");
  });

  it("is a path the sign-in dialog and the API accept as where to go next", () => {
    assert.equal(appPathSchema.safeParse(claimSetPath(SET, 1, "/uk/nmt/heohrafiia/nomenklatura/")).success, true);
  });

  it("keeps an id with characters a path must not carry inside its segment", () => {
    const path = claimSetPath("a/b?c", 1, "/p/");
    assert.equal(new URL(path, "https://app.fluxo.today").pathname, "/claim/set/a%2Fb%3Fc");
  });
});

describe("claimSetUrl", () => {
  it("points the plain link at the same path on the web app", () => {
    assert.equal(
      claimSetUrl("https://app.fluxo.today", SET, 2, "/uk/nmt/fizyka/odynytsi-si/"),
      `https://app.fluxo.today${claimSetPath(SET, 2, "/uk/nmt/fizyka/odynytsi-si/")}`,
    );
  });
});

describe("saveEntry", () => {
  it("asks the dialog for a sign-up that saves, then the set claim", () => {
    const next = claimSetPath(SET, 1, "/uk/nmt/khimiia/tryvialni-nazvy/");
    assert.deepEqual(saveEntry(next, "deck-save"), { mode: "signUp", next, from: "deck-save", intent: "save" });
  });
});

describe("one campaign for every save", () => {
  it("names the page the same way for a deck and for the generator, slashes or not", () => {
    const deck = new URL(claimSetPath(SET, 1, "/uk/henerator-testiv/"), "https://app.fluxo.today");
    const draft = new URL(claimPath("d1", "uk/henerator-testiv"), "https://app.fluxo.today");
    assert.equal(deck.searchParams.get("utm_campaign"), draft.searchParams.get("utm_campaign"));
    assert.equal(deck.searchParams.get("utm_source"), draft.searchParams.get("utm_source"));
  });
});
