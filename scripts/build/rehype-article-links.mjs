// Puts the links of src/data/article-text-links.mjs into the articles. A phrase the backend has
// reworded only warns: a publish must not fail over a link.
const ARTICLE = /src\/content\/blog\/generated\/([a-z]{2}\/[^/]+)\.mdx?$/;
const CLOSED = new Set(["a", "code", "pre", "h1", "h2", "h3", "h4", "h5", "h6"]);

const linkIn = (node, link, inParagraph) => {
  if (!Array.isArray(node.children) || CLOSED.has(node.tagName)) return false;
  const readable = inParagraph || node.tagName === "p";
  const index = readable ? node.children.findIndex((child) => child.type === "text" && child.value.includes(link.phrase)) : -1;
  if (index === -1) return node.children.some((child) => linkIn(child, link, readable));

  const { value } = node.children[index];
  const at = value.indexOf(link.phrase);
  const text = (part) => (part ? [{ type: "text", value: part }] : []);
  node.children.splice(
    index,
    1,
    ...text(value.slice(0, at)),
    { type: "element", tagName: "a", properties: { href: link.href }, children: [{ type: "text", value: link.phrase }] },
    ...text(value.slice(at + link.phrase.length)),
  );
  return true;
};

export default function rehypeArticleLinks({ links, warn = console.warn }) {
  return (tree, file) => {
    const article = (file?.path ?? file?.history?.[0] ?? "").match(ARTICLE)?.[1];
    (links[article] ?? [])
      .filter((link) => !linkIn(tree, link, false))
      .forEach((link) => warn(`[article-links] ${article}: no paragraph says "${link.phrase}", so there is no link to ${link.href}`));
  };
}
