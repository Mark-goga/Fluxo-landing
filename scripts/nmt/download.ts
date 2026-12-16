// УЦОЯО's PDFs, downloaded once into scripts/nmt/.cache (git-ignored) under a hash of their URL.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(new URL(import.meta.url).pathname), "..", "..");
export const CACHE = join(ROOT, "scripts", "nmt", ".cache");

export const cachePath = (url: string) => join(CACHE, `${createHash("sha1").update(url).digest("hex").slice(0, 12)}.pdf`);

export const cachedPdf = async (url: string): Promise<string> => {
  mkdirSync(CACHE, { recursive: true });
  const file = cachePath(url);
  if (existsSync(file)) return file;
  const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (fluxo.today NMT import)" } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  writeFileSync(file, Buffer.from(await response.arrayBuffer()));
  return file;
};
