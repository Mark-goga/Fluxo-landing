import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { choiceHtml, hasMedia, mediaHtml } from "./media";

const map = { src: "/nmt/2025-1/03.png", alt: "Картосхема «Галицько-Волинська держава»", width: 420, height: 359 };

describe("task pictures", () => {
  it("keeps the size and the alt text, and loads lazily", () => {
    const html = mediaHtml(map);
    assert.match(html, /width="420" height="359"/);
    assert.match(html, /alt="Картосхема «Галицько-Волинська держава»"/);
    assert.match(html, /loading="lazy"/);
    assert.ok(hasMedia(html));
  });

  it("escapes what comes from a data file", () => {
    const html = mediaHtml({ ...map, src: '/x.png" onerror="alert(1)', caption: "<b>підпис</b>" });
    assert.ok(!html.includes('" onerror="'));
    assert.ok(html.includes("&lt;b&gt;підпис&lt;/b&gt;"));
  });

  it("builds an option from a picture, a label or both", () => {
    assert.equal(hasMedia(choiceHtml({ text: "Волинь" })), false);
    assert.match(choiceHtml({ media: map, text: "«Даєш КИЇВ!»" }), /qp-media--option.*<span>«Даєш КИЇВ!»<\/span>/s);
  });
});
