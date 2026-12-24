import assert from "node:assert/strict";
import { test } from "node:test";
import { withWebpSiblings } from "./use-webp-siblings.mjs";

test("shows the WebP where one exists and leaves every other picture alone", () => {
  const html = `<img src="/assets/blog/card-1.png"><img src="/assets/blog/card-9.png"><meta content="https://fluxo.today/assets/covers/card-1.png"><i style="background-image:url('/assets/blog/card-1.png')">`;
  assert.equal(
    withWebpSiblings(html, (name) => name === "card-1"),
    `<img src="/assets/blog/card-1.webp"><img src="/assets/blog/card-9.png"><meta content="https://fluxo.today/assets/covers/card-1.png"><i style="background-image:url('/assets/blog/card-1.webp')">`,
  );
});
