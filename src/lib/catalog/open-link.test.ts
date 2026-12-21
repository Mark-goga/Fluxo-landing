import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { appPathSchema } from "@kit/lib/web-app-auth";
import { openPath, openUrl, saveEntry } from "./open-link";

describe("openPath", () => {
  it("opens the code with the page's campaign", () => {
    const path = openPath("K7MQ9X", "deck", "/uk/nmt/anhliiska-mova/nepravylni-diieslova/");
    const url = new URL(path, "https://app.fluxo.today");
    assert.equal(url.pathname, "/open/K7MQ9X");
    assert.equal(url.searchParams.get("utm_source"), "fluxo.today");
    assert.equal(url.searchParams.get("utm_medium"), "deck");
    assert.equal(url.searchParams.get("utm_campaign"), "uk-nmt-anhliiska-mova-nepravylni-diieslova");
  });

  it("is a path the sign-in dialog and the API accept as where to go next", () => {
    assert.equal(appPathSchema.safeParse(openPath("K7MQ9X", "tool", "/en/tools/quiz/")).success, true);
  });

  it("makes an absolute link to the web app for a visitor the dialog does not take in", () => {
    assert.equal(openUrl("https://app.fluxo.today", openPath("K7MQ9X", "tool", "/p/")), "https://app.fluxo.today/open/K7MQ9X?utm_source=fluxo.today&utm_medium=tool&utm_campaign=p");
  });

  it("signs a new visitor up on the way to the code", () => {
    assert.deepEqual(saveEntry("/open/K7MQ9X", "deck-save"), { mode: "signUp", next: "/open/K7MQ9X", from: "deck-save", intent: "save" });
  });
});
