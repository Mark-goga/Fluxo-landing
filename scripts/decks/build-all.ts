// npm run decks:build — runs every deck builder in this folder, one after another, each in its own
// process (a builder stops its process on the first deck it refuses). Pages are cached in
// .cache, so a second run reads nothing from the network; delete .cache to check every card against
// today's pages. `npm run decks:build -- biology` runs only the builders whose name holds "biology".
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./wiki";

const FOLDER = join(ROOT, "scripts", "decks");
// Modules the builders share; they build nothing themselves.
const SHARED = new Set(["build-all.ts", "wiki.ts", "checks.ts", "write-deck.ts", "mention-deck.ts", "capitals.ts"]);
const filter = process.argv[2] ?? "";

const builders = readdirSync(FOLDER)
  .filter((file) => file.endsWith(".ts") && !SHARED.has(file) && file.includes(filter))
  .sort();

const failed = builders.filter((file) => {
  console.log(`\n▶ ${file}`);
  const run = spawnSync("npx", ["tsx", join(FOLDER, file)], { cwd: ROOT, stdio: "inherit" });
  return run.status !== 0;
});

console.log(`\n${builders.length - failed.length}/${builders.length} builders passed${failed.length ? `; failed: ${failed.join(", ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
