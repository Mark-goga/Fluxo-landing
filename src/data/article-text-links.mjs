// Links inside the text of published articles. The backend rewrites the articles on every publish,
// so the links live here and are put in when the site is built. `phrase` is words of a paragraph as
// they stand in the article; the first match becomes the link.
const FORGETTING_CURVE = "/blog/forgetting-curve-explained-why-memory-fades-fast/";

/** @type {Readonly<Record<string, readonly { phrase: string, href: string }[]>>} */
export const articleTextLinks = {
  "en/why-do-i-forget-everything-i-learn": [{ phrase: "forgetting follows a predictable shape", href: FORGETTING_CURVE }],
  "en/interleaving-vs-blocked-practice-why-harder-learning-produces-better-long-term-retention": [
    { phrase: "Ebbinghaus forgetting curve", href: FORGETTING_CURVE },
  ],
  "en/how-to-retain-information-long-term-8-proven-methods": [{ phrase: "forgetting curve", href: FORGETTING_CURVE }],
  "en/how-to-learn-without-forgetting": [{ phrase: "right before it fades", href: FORGETTING_CURVE }],
  "en/how-to-remember-what-you-learn": [{ phrase: "Forgetting Curve", href: FORGETTING_CURVE }],
};
