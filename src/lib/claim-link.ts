// Where every "save to Fluxo" press on the site leads: a claim screen of the web app, with the
// page that sent the visitor as the campaign, and the sign-in dialog entry that signs a new
// visitor up on the way. The generator saves a draft (/claim/<draftId>), a deck page a catalog
// set (/claim/set/<setId>); both build their links here, so the campaigns read the same.
import type { WebAppEntry } from "@kit/lib/web-app-auth";

export type ClaimMedium = "tool" | "deck";

const campaignOf = (page: string): string => page.replace(/^\/+|\/+$/g, "").replace(/\//g, "-");

/** A path inside the web app: the claim screen, its own query, then the campaign. */
export const claimLink = (path: string, medium: ClaimMedium, page: string, query: Record<string, string> = {}): string => {
  const params = new URLSearchParams({
    ...query,
    utm_source: "fluxo.today",
    utm_medium: medium,
    utm_campaign: campaignOf(page),
  });
  return `${path}?${params.toString()}`;
};

/** The same claim as a plain link to the web app, for a visitor the dialog does not take in. */
export const claimLinkUrl = (appUrl: string, link: string): string => new URL(link, appUrl).href;

/** The dialog entry of a save: a new visitor signs up, then lands on the claim screen. */
export const saveEntry = (next: string, from: "tool-save" | "deck-save"): WebAppEntry => ({ mode: "signUp", next, from, intent: "save" });
