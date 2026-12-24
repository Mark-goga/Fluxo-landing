import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { isBlogPath } from "@kit/scripts/blog-routes";
import { articleTextLinks } from "./article-text-links.mjs";

const article = (slug: string) => `src/content/blog/generated/${slug}.mdx`;
type Redirect = { source: string; destination: string };
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8")) as { redirects: Redirect[] };

describe("links kept apart from the backend's articles", () => {
  it("lead to a published article and stand on words the article has", () => {
    Object.entries(articleTextLinks).forEach(([slug, links]) =>
      links.forEach(({ phrase, href }) => {
        assert.ok(readFileSync(article(slug), "utf8").includes(phrase), `${slug}: ${phrase}`);
        assert.ok(existsSync(article(href.replace("/blog/", "en/").replace(/\/$/, ""))), href);
      }),
    );
  });

  it("send the retired RemNote article to its page, ahead of the redirect a publish writes", () => {
    const slug = "remnote-vs-obsidian-vs-fluxo-which-study-tool-fits-your-workflow";
    const [first] = redirects.filter(({ source }) => source.includes(slug));
    assert.equal(first?.destination, "/remnote-vs-obsidian/");
    assert.equal(isBlogPath(first?.source ?? "/blog/"), false);
  });
});
