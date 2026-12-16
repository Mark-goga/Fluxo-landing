// Checks the links every official test page credits: УЦОЯО's page that publishes the test, the
// PDF itself and the report. A page passes when it answers and still links the PDF; a PDF or a
// report passes when it answers. testportal.gov.ua is often closed to requests from outside
// Ukraine, so a URL that does not answer is looked up in the Internet Archive: the line then
// says which snapshot proves it, and the check fails only for what neither source has.
// Run: npm run nmt:links
import { officialSources } from "./sources";

type Verdict = { url: string; ok: boolean; how: string };

const TIMEOUT = 20_000;
const HEADERS = { "user-agent": "Mozilla/5.0 (compatible; fluxo-landing link check)" };

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// A host that timed out once is not asked again: from outside Ukraine testportal.gov.ua does not
// answer at all, and every try would cost the whole timeout.
const silent = new Set<string>();

// The Archive answers 429 when asked too often, so it gets a pause after every request and a
// growing wait before each retry.
const isArchive = (url: string) => /(^|\.)archive\.org$/.test(new URL(url).hostname);

const fetchText = async (url: string, attempt = 0): Promise<{ status: number; text: string } | null> => {
  const host = new URL(url).hostname;
  if (silent.has(host)) return null;
  try {
    const response = await fetch(url, { headers: HEADERS, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT) });
    const type = response.headers.get("content-type") ?? "";
    const text = type.includes("html") || type.includes("json") ? await response.text() : "";
    if (!text) await response.body?.cancel();
    if (isArchive(url)) await pause(1500);
    if (response.status === 429 && attempt < 5) {
      await pause(10_000 * 2 ** attempt);
      return fetchText(url, attempt + 1);
    }
    // Still refused after every retry: the host has closed for a while, so the rest of the run
    // does not wait on it again.
    if (response.status === 429) silent.add(host);
    return { status: response.status, text };
  } catch {
    if (!isArchive(url)) silent.add(host);
    return null;
  }
};

const json = async (url: string) => {
  const answer = await fetchText(url);
  if (!answer || answer.status !== 200) return null;
  try {
    return JSON.parse(answer.text) as unknown;
  } catch {
    return null;
  }
};

// The newest snapshot the Archive holds with status 200, and its raw copy (`id_`), or null.
// The availability API now and then answers with no snapshot for a page it holds, so an empty answer is asked twice.
const archived = async (url: string, tries = 2): Promise<{ at: string; raw: string } | null> => {
  const data = (await json(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`)) as {
    archived_snapshots?: { closest?: { timestamp?: string; status?: string } };
  } | null;
  const closest = data?.archived_snapshots?.closest;
  if (closest?.status === "200" && closest.timestamp) return { at: closest.timestamp, raw: `https://web.archive.org/web/${closest.timestamp}id_/${url}` };
  return tries > 1 ? archived(url, tries - 1) : null;
};

const pathOf = (url: string) => new URL(url).pathname;

const checkFile = async (url: string): Promise<Verdict> => {
  const live = await fetchText(url);
  if (live && live.status === 200) return { url, ok: true, how: "live 200" };
  const copy = await archived(url);
  if (copy) return { url, ok: true, how: `${live ? `live ${live.status}` : "live unreachable"}, archived ${copy.at}` };
  return { url, ok: false, how: live ? `live ${live.status}, not archived` : "live unreachable, not archived" };
};

const checkPage = async (page: string, files: string[]): Promise<Verdict> => {
  const live = await fetchText(page);
  const linksAll = (html: string) => files.filter((file) => !html.includes(pathOf(file)));
  if (live && live.status === 200) {
    const missing = linksAll(live.text);
    return { url: page, ok: missing.length === 0, how: missing.length ? `live 200, does not link ${missing.join(", ")}` : "live 200, links every file" };
  }
  const copy = await archived(page);
  if (!copy) return { url: page, ok: false, how: live ? `live ${live.status}, not archived` : "live unreachable, not archived" };
  const html = await fetchText(copy.raw);
  if (!html || html.status !== 200) return { url: page, ok: false, how: `archived ${copy.at}, snapshot ${html ? `answered ${html.status}` : "not asked: web.archive.org refuses requests for now"}` };
  const missing = linksAll(html.text);
  const state = live ? `live ${live.status}` : "live unreachable";
  return { url: page, ok: missing.length === 0, how: missing.length ? `${state}, archived ${copy.at} does not link ${missing.join(", ")}` : `${state}, archived ${copy.at} links every file` };
};

const run = async () => {
  const pages = new Map<string, Set<string>>();
  officialSources.forEach((source) => pages.set(source.page, (pages.get(source.page) ?? new Set()).add(source.file)));
  const files = [...new Set(officialSources.flatMap((source) => [source.file, ...(source.report ? [source.report] : [])]))];
  const verdicts: Verdict[] = [];
  for (const [page, linked] of pages) {
    const verdict = await checkPage(page, [...linked]);
    verdicts.push(verdict);
    console.log(`${verdict.ok ? "ok  " : "FAIL"} page ${verdict.url} — ${verdict.how}`);
  }
  for (const file of files) {
    const verdict = await checkFile(file);
    verdicts.push(verdict);
    console.log(`${verdict.ok ? "ok  " : "FAIL"} file ${verdict.url} — ${verdict.how}`);
  }
  const failed = verdicts.filter((verdict) => !verdict.ok);
  console.log(`${verdicts.length - failed.length}/${verdicts.length} links proven`);
  if (failed.length) process.exit(1);
};

await run();
