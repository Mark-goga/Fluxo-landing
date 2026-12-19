// The English master texts a translator works from, as JSON:
// node scripts/i18n/run-vite.mjs scripts/i18n/export-en.ts <out-dir>
// Writes landing, about, download, generator, deck-page and extras .en.json into <out-dir>.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { about, download, generator, landing } from "@site/i18n/en";

const out = process.argv[3];
if (!out) throw new Error("Usage: node scripts/i18n/run-vite.mjs scripts/i18n/export-en.ts <out-dir>");
mkdirSync(out, { recursive: true });

const write = (name: string, value: unknown) => writeFileSync(join(out, `${name}.en.json`), `${JSON.stringify(value, null, 2)}\n`);

write("landing", landing);
write("about", about);
write("download", download);
write("generator", generator);
copyFileSync(join(process.cwd(), "scripts/i18n/deck-page.en.json"), join(out, "deck-page.en.json"));
copyFileSync(join(process.cwd(), "scripts/i18n/extras.en.json"), join(out, "extras.en.json"));
console.log(`exported to ${out}`);
