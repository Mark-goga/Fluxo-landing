import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { CatalogDraftError, createCatalogDraft } from "./catalog-api";

const REQUEST = {
  item: { slug: "english-irregular-verbs-en" },
  sourcePage: "/en/decks/irregular-verbs/",
  turnstileToken: "token",
};

const answer = (status: number, body: unknown) =>
  mock.method(globalThis, "fetch", () => Promise.resolve(new Response(JSON.stringify(body), { status })));

const failureOf = async (run: Promise<unknown>) => {
  const error = await run.then(() => null, (caught: unknown) => caught);
  assert.ok(error instanceof CatalogDraftError);
  return error.failure;
};

afterEach(() => {
  mock.restoreAll();
});

describe("createCatalogDraft", () => {
  it("asks the public catalog for a code for the fluxo app and returns it", async () => {
    const fetch = answer(201, { code: "K7MQ9X", url: "https://app.fluxo.today/open/K7MQ9X", expiresAt: "2027-01-17T10:00:00.000Z" });
    assert.equal(await createCatalogDraft("https://api.fluxo.today/", REQUEST), "K7MQ9X");
    const [url, init] = fetch.mock.calls[0]?.arguments ?? [];
    assert.equal(url, "https://api.fluxo.today/public/catalog/drafts");
    assert.deepEqual(JSON.parse(String(init?.body)), { app: "fluxo", params: {}, ...REQUEST });
  });

  it("says gone when the set left the catalog, failed for anything else", async () => {
    answer(404, { code: "catalog.item_unknown" });
    assert.equal(await failureOf(createCatalogDraft("https://api", REQUEST)), "gone");
    mock.restoreAll();
    answer(500, {});
    assert.equal(await failureOf(createCatalogDraft("https://api", REQUEST)), "failed");
    mock.restoreAll();
    answer(201, { code: "nope" });
    assert.equal(await failureOf(createCatalogDraft("https://api", REQUEST)), "failed");
  });

  it("sends nothing when the page's item is not one the contract takes", async () => {
    const fetch = answer(201, {});
    const bad = { ...REQUEST, item: { slug: "" } };
    assert.equal(await failureOf(createCatalogDraft("https://api", bad)), "failed");
    assert.equal(fetch.mock.callCount(), 0);
  });
});
