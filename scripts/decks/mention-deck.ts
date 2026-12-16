// The builder of the decks whose every card is a fact an article states: a vitamin and the
// disease its lack causes, a scientist and the discovery, a monument and its city. Each card
// names its article and the word stems the article must contain; by default they must be in the
// article's opening, where Wikipedia sums up what the thing is. A card with any stem missing
// stops the deck, so nothing is written that the page does not say.
import { lead, names, Problems, prose } from "./checks";
import { pageUrl, wikitext } from "./wiki";
import { writeDeck } from "./write-deck";
import type { Deck } from "../../src/data/decks/deck-schema";

export type MentionCard = {
  front: string;
  back: string;
  extra?: string;
  // The article to read, and the stems it must name; `in: "article"` looks past the opening.
  article: string;
  stems: string[];
  in?: "lead" | "article";
};

export type MentionTopic = { key: string; title: string; range: string; cards: MentionCard[] };

type MentionDeck = Pick<Deck, "slug" | "subject" | "kind" | "title"> & {
  site: string;
  sourceLabel: string;
  sourceArticle: string;
  topics: MentionTopic[];
};

export const buildMentionDeck = async (deck: MentionDeck): Promise<void> => {
  const problems = new Problems();
  const topics = await Promise.all(
    deck.topics.map(async (topic) => ({
      key: topic.key,
      title: topic.title,
      range: topic.range,
      items: await Promise.all(
        topic.cards.map(async (card, index) => {
          const text = await wikitext(deck.site, card.article);
          if (problems.check(text.length > 0, `${card.front}: no article "${card.article}"`)) {
            const where = card.in === "article" ? prose(text) : lead(text);
            const missing = card.stems.filter((stem) => !names(where, stem));
            problems.check(missing.length === 0, `${card.front}: "${card.article}" (${card.in ?? "lead"}) does not name ${missing.map((stem) => `"${stem}"`).join(", ")}`);
          }
          return { key: `${topic.key}-${index + 1}`, front: card.front, back: card.back, ...(card.extra ? { extra: card.extra } : {}) };
        }),
      ),
    })),
  );
  problems.stopIfAny(deck.slug);
  writeDeck({
    slug: deck.slug,
    subject: deck.subject,
    kind: deck.kind,
    title: deck.title,
    source: { label: deck.sourceLabel, url: pageUrl(deck.site, deck.sourceArticle) },
    topics,
  });
};
