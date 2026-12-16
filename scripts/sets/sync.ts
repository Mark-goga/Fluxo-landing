// npm run sync:sets — pulls the official decks from the Fluxo backend (GET
// /public/fluxo/sets/official) into src/data/decks, the way sync:blog pulls articles. The
// backend keeps the decks (MindAI-backend …/sets/official/decks) and publishes them into its
// set catalog when it starts; this writes each deck with the catalog set it saves into, so the
// site builds without asking the backend anything. Run it against the stand while you work
// (`pnpm stand:fluxo` prints the command), look at the pages, then commit the JSON.
// Env: SETS_API_URL (defaults to LEADS_API_URL). `--dry-run` only prints what would change.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { officialSetsControllerListResponse } from "../../src/api/sets/fluxo-sets.zod";
import { deckSchema } from "../../src/data/decks/deck-schema";
import { decks } from "../../src/data/decks";

const DECKS_DIR = join(import.meta.dirname, "..", "..", "src", "data", "decks");

const dryRun = process.argv.includes("--dry-run");
const apiUrl = (process.env.SETS_API_URL ?? process.env.LEADS_API_URL ?? "").replace(/\/+$/, "");

const fileOf = (slug: string) => join(DECKS_DIR, `${slug}.json`);

const current = (slug: string): string | null => {
  try {
    return readFileSync(fileOf(slug), "utf8");
  } catch {
    return null;
  }
};

const main = async () => {
  if (!apiUrl) throw new Error("Set SETS_API_URL (or LEADS_API_URL) to the backend, e.g. the stand's tunnel.");
  const response = await fetch(`${apiUrl}/public/fluxo/sets/official`);
  if (!response.ok) throw new Error(`${apiUrl}: ${response.status} ${await response.text()}`);
  const official = officialSetsControllerListResponse.parse(await response.json());
  const pulled = official.decks.map(({ deck, set }) => deckSchema.parse({ ...deck, set }));

  const changes = pulled.map((deck) => {
    const next = `${JSON.stringify(deck, null, 2)}\n`;
    const before = current(deck.slug);
    const state = before === null ? "new" : before === next ? "same" : "changed";
    if (state !== "same" && !dryRun) writeFileSync(fileOf(deck.slug), next);
    return { slug: deck.slug, state, set: deck.set };
  });
  changes
    .filter((change) => change.state !== "same")
    .forEach((change) => console.log(`${change.state.padEnd(7)} ${change.slug}${change.set ? "" : " (not verified, no save button)"}`));
  console.log(`${changes.length} decks: ${changes.filter((change) => change.state !== "same").length} written${dryRun ? " (dry run)" : ""}.`);

  const known = new Set(Object.values(decks).map((deck) => deck.slug));
  const pulledSlugs = new Set(pulled.map((deck) => deck.slug));
  pulled
    .filter((deck) => !known.has(deck.slug))
    .forEach((deck) => console.log(`add ${deck.slug}.json to src/data/decks/index.ts and give it a page`));
  readdirSync(DECKS_DIR)
    .filter((file) => file.endsWith(".json") && !pulledSlugs.has(file.replace(/\.json$/, "")))
    .forEach((file) => console.log(`${file} is not on the backend: remove it here or add it there`));
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
