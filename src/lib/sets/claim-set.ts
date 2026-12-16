// The web app screen that saves a catalog set into the visitor's account. The path carries the
// set version the page was built with and the page's campaign (claim-link.ts).
import { claimLink, claimLinkUrl } from "@site/lib/claim-link";

export const claimSetPath = (setId: string, version: number, page: string): string =>
  claimLink(`/claim/set/${encodeURIComponent(setId)}`, "deck", page, { v: String(version) });

export const claimSetUrl = (appUrl: string, setId: string, version: number, page: string): string =>
  claimLinkUrl(appUrl, claimSetPath(setId, version, page));
