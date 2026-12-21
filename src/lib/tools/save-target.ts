// Where every "save to Fluxo" call to action on the NMT pages leads. A deck published in the
// Fluxo set catalog saves straight into the app: the page asks the catalog for a code, the
// sign-in dialog signs the visitor in (or up) and /open/<code> puts the whole deck into a space
// (deck-page.ts); without scripts the link just opens the web app. A deck not
// published yet and a subject page send to the generator. Official УЦОЯО tests are never
// saved: only Fluxo's own decks are.
import type { DeckId } from "@site/data/decks";
import { toolPaths } from "@site/data/tools/shared-uk";
import { webAppAuth } from "@site/config/stores";

export type SaveTarget =
  | { kind: "set"; setId: string; version: number; page: string }
  | { kind: "deck"; deck: DeckId }
  | { kind: "generator" };

export const saveHref = (target: SaveTarget): string =>
  target.kind === "set" ? webAppAuth.appUrl : toolPaths.generator;
