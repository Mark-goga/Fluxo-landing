// Checks "a place and its capital" against Wikidata: the item behind the place's Ukrainian
// Wikipedia article must have exactly one capital (P36), and the capital's Ukrainian label or
// article title must be the card's answer. A place with two current capitals is refused unless
// the card names the second one too (`also`), which the card then shows under the answer.
import { Problems } from "./checks";
import { itemOf, plain, sparql } from "./wiki";

export type CapitalCard = { front: string; article?: string; capital: string; also?: string };

// "Люксембург (місто)" and "Люксембург" are the same answer.
const bare = (title: string) => plain(title.replace(/\s*\([^)]*\)\s*$/, ""));

export const checkCapitals = async (site: string, cards: CapitalCard[], problems: Problems): Promise<void> => {
  await Promise.all(
    cards.map(async (card) => {
      const item = await itemOf(site, card.article ?? card.front);
      if (!problems.check(item !== "", `${card.front}: no Wikidata item for "${card.article ?? card.front}"`)) return;
      const rows = await sparql(
        `SELECT ?capital ?label ?article WHERE { wd:${item} p:P36 ?statement . ?statement ps:P36 ?capital . FILTER NOT EXISTS { ?statement pq:P582 ?end } OPTIONAL { ?capital rdfs:label ?label FILTER(lang(?label) = "uk") } OPTIONAL { ?article schema:about ?capital ; schema:isPartOf <https://${site}/> } }`,
      );
      const namesOf = (capital: string) =>
        rows
          .filter((row) => row.capital === capital)
          .flatMap((row) => [row.label ?? "", decodeURIComponent((row.article ?? "").split("/wiki/").at(-1) ?? "").replace(/_/g, " ")])
          .filter(Boolean)
          .map(bare);
      const capitals = [...new Set(rows.map((row) => row.capital))].map(namesOf);
      const wanted = [card.capital, ...(card.also ? [card.also] : [])].map(bare);
      const all = capitals.flat();
      problems.check(capitals.length === wanted.length, `${card.front} (${item}): ${capitals.length} current capitals (${all.join(" / ")}), the card names ${wanted.length}`);
      problems.check(wanted.every((name) => all.includes(name)), `${card.front} (${item}): capital is ${[...new Set(all)].join(" / ") || "unknown"}, not ${wanted.join(" + ")}`);
    }),
  );
};
