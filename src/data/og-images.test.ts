import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { it } from "node:test";
import { siteLocales } from "../config/locales";

// Chat apps drop a heavy picture, so 300 KB is the limit.
siteLocales.forEach((lang) =>
  it(`/${lang}/ has its picture for shared links (draw it at /og/home/${lang}/ in dev)`, () => {
    assert.ok(statSync(`public/assets/og/${lang}.jpg`).size < 300_000);
  }),
);
