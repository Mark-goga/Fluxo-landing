import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { seoLinkProblems } from "@kit/lib/pages/seo-links";
import { seoCampaign, seoLinks } from "./seo-links";

describe("fluxo /go links", () => {
  it("are sound", () => {
    assert.deepEqual(seoLinkProblems(seoLinks), []);
  });

  it("give every page of a subject the subject's link and the pages beside it their own", () => {
    assert.equal(seoCampaign("/uk/nmt/"), "s-fx-nmt");
    assert.equal(seoCampaign("/uk/nmt/istoriia-ukrainy/daty/"), "s-fx-nmt-istoriia-ukrainy");
    assert.equal(seoCampaign("/uk/nmt/khimiia/nmt-2024/"), "s-fx-nmt-khimiia");
    assert.equal(seoCampaign("/uk/nmt/zastosunky/"), "s-fx-nmt-apps-uk");
    assert.equal(seoCampaign("/pl/fiszki/czasowniki-nieregularne-angielski/"), "s-fx-verbs-pl");
    assert.equal(seoCampaign("/pl/fiszki/slowka-angielskie/"), "s-fx-words-pl");
    assert.equal(seoCampaign("/tools/notes-to-flashcards/"), "s-fx-cards-en");
    assert.equal(seoCampaign("/de/notenrechner/"), "s-fx-calc-de");
    assert.equal(seoCampaign("/de/notenpunkte-in-noten/"), "s-fx-points-de");
    assert.throws(() => seoCampaign("/uk/nmt/new-page/"));
  });

  it("still have every slug the stores know", () => {
    const published = ["s-fx-nmt", "s-fx-nmt-istoriia-ukrainy", "s-fx-nmt-ukrainska-mova", "s-fx-verbs-pl", "s-fx-cards-uk", "s-fx-notes-app-en"];
    assert.deepEqual(published.filter((slug) => !seoLinks.some((link) => link.slug === slug)), []);
  });
});
