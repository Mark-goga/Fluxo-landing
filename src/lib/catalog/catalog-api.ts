// A deck page's "Save to Fluxo": the public catalog puts the current version of the deck's set,
// found by the deck's slug, behind a short code (POST /public/catalog/drafts), and the web app's
// /open/<code> saves it into the account.
// The shapes come from the MindAI contract (`npm run contracts:tools` regenerates them).
import { tunnelHeaders } from "@kit/lib/tunnel-headers";
import {
  publicCatalogControllerCreate201Response,
  publicCatalogControllerCreateBody,
} from "@site/api/catalog/public-catalog.zod";

export type CatalogDraftRequest = {
  item: { slug: string };
  sourcePage: string;
  /** The campaign of the visit (kit visitUtm), so the app knows where a new user came from. */
  utm?: Record<string, string>;
  turnstileToken: string;
};

/** Why no code came back: the set is gone from the catalog, or anything else. */
export type CatalogDraftFailure = "gone" | "failed";

export class CatalogDraftError extends Error {
  constructor(readonly failure: CatalogDraftFailure) {
    super(`catalog draft failed: ${failure}`);
    this.name = "CatalogDraftError";
  }
}

const GONE_STATUSES = new Set([404, 410]);

export const createCatalogDraft = async (apiBase: string, request: CatalogDraftRequest): Promise<string> => {
  const body = publicCatalogControllerCreateBody.safeParse({ app: "fluxo", ...request });
  if (!body.success) throw new CatalogDraftError("failed");
  const url = `${apiBase.replace(/\/+$/, "")}/public/catalog/drafts`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...tunnelHeaders(url) },
    body: JSON.stringify(body.data),
  }).catch(() => null);
  if (!response) throw new CatalogDraftError("failed");
  if (!response.ok) throw new CatalogDraftError(GONE_STATUSES.has(response.status) ? "gone" : "failed");
  const parsed = publicCatalogControllerCreate201Response.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new CatalogDraftError("failed");
  return parsed.data.code;
};
