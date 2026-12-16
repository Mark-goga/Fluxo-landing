// Where every "save to Fluxo" call to action on the NMT pages leads. A deck published in the
// Fluxo set catalog saves straight into the app: the page's sign-in dialog signs the visitor in
// (or up) and opens /claim/set/<id>, which puts the whole deck into a space. A deck not
// published yet and a subject page send to the generator. Official УЦОЯО tests are never
// saved: only Fluxo's own decks are.
import type { DeckId } from "@site/data/decks";
import { toolPaths } from "@site/data/tools/shared-uk";
import { webAppAuth } from "@site/config/stores";
import { claimSetUrl } from "@site/lib/sets/claim-set";

export type SaveTarget =
  | { kind: "set"; setId: string; version: number; page: string }
  | { kind: "deck"; deck: DeckId }
  | { kind: "generator" };

export const saveHref = (target: SaveTarget): string =>
  target.kind === "set" ? claimSetUrl(webAppAuth.appUrl, target.setId, target.version, target.page) : toolPaths.generator;
