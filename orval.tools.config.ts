import { defineConfig } from "orval";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { keepTaggedOperations } from "./landing-kit/src/openapi/keep-tagged-operations";

// The free tool pages call only the public Fluxo tools operations of the MindAI API.
// `npm run contracts:sync -- --source <mindai.json>` refreshes the spec they are generated from.
const TOOLS_TAG = "public/fluxo/tools";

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
});
