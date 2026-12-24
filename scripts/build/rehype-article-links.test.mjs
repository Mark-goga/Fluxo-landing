import assert from "node:assert/strict";
import { test } from "node:test";
import rehypeArticleLinks from "./rehype-article-links.mjs";

const text = (value) => ({ type: "text", value });
const element = (tagName, ...children) => ({ type: "element", tagName, properties: {}, children });
const html = (node) =>
  node.type === "text"
    ? node.value
    : `<${node.tagName}${node.properties.href ? ` href="${node.properties.href}"` : ""}>${node.children.map(html).join("")}</${node.tagName}>`;

const links = { "en/memory": [{ phrase: "forgetting curve", href: "/blog/curve/" }] };
const run = (children, slug = "en/memory") => {
  const tree = { type: "root", children };
  const warnings = [];
  rehypeArticleLinks({ links, warn: (message) => warnings.push(message) })(tree, { path: `/site/src/content/blog/generated/${slug}.mdx` });
  return { page: tree.children.map(html).join(""), warnings };
};

test("links the first paragraph that says the phrase, once, and leaves headings alone", () => {
  const { page, warnings } = run([
    element("h2", text("The forgetting curve")),
    element("p", text("The forgetting curve is steep.")),
    element("p", text("The forgetting curve again.")),
  ]);
  assert.equal(page, '<h2>The forgetting curve</h2><p>The <a href="/blog/curve/">forgetting curve</a> is steep.</p><p>The forgetting curve again.</p>');
  assert.deepEqual(warnings, []);
});

test("finds the phrase in bold text and never puts a link inside a link", () => {
  const { page } = run([element("p", element("a", text("forgetting curve")), text(" or "), element("strong", text("forgetting curve")))]);
  assert.equal(page, '<p><a>forgetting curve</a> or <strong><a href="/blog/curve/">forgetting curve</a></strong></p>');
});

test("warns when the article was reworded, and does nothing to other articles", () => {
  const reworded = run([element("p", text("Memory fades."))]);
  assert.equal(reworded.page, "<p>Memory fades.</p>");
  assert.equal(reworded.warnings.length, 1);
  assert.deepEqual(run([element("p", text("The forgetting curve"))], "es/memory"), { page: "<p>The forgetting curve</p>", warnings: [] });
});
