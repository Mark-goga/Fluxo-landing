// Where every "save to Fluxo" press on the site leads: the web app's /open/<code>, with the
// page that sent the visitor as the campaign, and the sign-in dialog entry that signs a new
// visitor up on the way. The generator's answer carries its code; a deck page asks the public
// catalog for one (catalog-api.ts). Both build their links here, so the campaigns read the same.
import type { WebAppEntry } from "@kit/lib/web-app-auth";

export type OpenMedium = "tool" | "deck";

const campaignOf = (page: string): string => page.replace(/^\/+|\/+$/g, "").replace(/\//g, "-");

/** The web app path that opens a code, then the campaign. */
export const openPath = (code: string, medium: OpenMedium, page: string): string => {
  const params = new URLSearchParams({
    utm_source: "fluxo.today",
    utm_medium: medium,
    utm_campaign: campaignOf(page),
  });
  return `/open/${encodeURIComponent(code)}?${params.toString()}`;
};

/** The same path as a plain link to the web app, for a visitor the dialog does not take in. */
export const openUrl = (appUrl: string, path: string): string => new URL(path, appUrl).href;

/** The dialog entry of a save: a new visitor signs up, then lands on the open screen. */
export const saveEntry = (next: string, from: "tool-save" | "deck-save"): WebAppEntry => ({ mode: "signUp", next, from, intent: "save" });
