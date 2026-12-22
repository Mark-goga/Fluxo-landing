import { defineConfig } from "orval";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { keepTaggedOperations } from "./landing-kit/src/openapi/keep-tagged-operations";

// The free tool pages call only the public Fluxo tools operations of the MindAI API. The deck
// files are checked by the schema of the operation catalog:publish sends them to (the official
// decks of the Fluxo catalog), and the deck pages ask the public catalog for a deck's code.
// `npm run contracts:sync -- --source <mindai.json>` refreshes the spec they are generated from.
const TOOLS_TAG = "public/fluxo/tools";
const SETS_TAG = "admin/fluxo/sets/official";
const CATALOG_TAG = "public/catalog";

const configDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  fluxoToolsZod: {
    input: {
      target: path.join(configDir, "landing-kit/src/openapi/mindai.json"),
      parserOptions: { validate: false },
      filters: { tags: [TOOLS_TAG] },
      override: { transformer: keepTaggedOperations(TOOLS_TAG) },
    },
    output: {
      target: "./src/api/tools/fluxo-tools.zod.ts",
      client: "zod",
      mode: "single",
      fileExtension: ".zod.ts",
      override: { zod: { strict: { response: true } } },
    },
  },
  fluxoSetsZod: {
    input: {
      target: path.join(configDir, "landing-kit/src/openapi/mindai.json"),
      parserOptions: { validate: false },
      filters: { tags: [SETS_TAG] },
      override: { transformer: keepTaggedOperations(SETS_TAG) },
    },
    output: {
      target: "./src/api/sets/fluxo-sets.zod.ts",
      client: "zod",
      mode: "single",
      fileExtension: ".zod.ts",
    },
  },
  publicCatalogZod: {
    input: {
      target: path.join(configDir, "landing-kit/src/openapi/mindai.json"),
      parserOptions: { validate: false },
      filters: { tags: [CATALOG_TAG] },
      override: { transformer: keepTaggedOperations(CATALOG_TAG) },
    },
    output: {
      target: "./src/api/catalog/public-catalog.zod.ts",
      client: "zod",
      mode: "single",
      fileExtension: ".zod.ts",
      override: { zod: { generateEachHttpStatus: true } },
    },
  },
});
