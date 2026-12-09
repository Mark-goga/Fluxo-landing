// The generator's rules that do not touch the page: when the pasted text may be sent, what a
// "make the other kind" press sends, and where "Save to Fluxo" leads. A result always belongs
// to the text in the box: nothing is ever generated from a text the visitor removed.
import type { ToolKind } from "./tools-api";

export const PRACTICE_MIN_LETTERS = 30;

export type InputCheck = {
  tooShort: boolean;
  tooLong: boolean;
  ready: boolean;
};

const letters = (text: string) => text.replace(/\s/g, "").length;

export const checkInput = (text: string, maxChars: number): InputCheck => {
  const tooShort = letters(text) < PRACTICE_MIN_LETTERS;
  const tooLong = text.length > maxChars;
  return { tooShort, tooLong, ready: !tooShort && !tooLong };
};

export type GenerateRequest = { kind: ToolKind; text: string };

// A press on "make a quiz/cards" sends the text that is in the box now, or nothing when the
// box cannot be sent (the visitor is pointed at it instead).
export const requestFor = (wanted: ToolKind, boxText: string, maxChars: number): GenerateRequest | null =>
  checkInput(boxText, maxChars).ready ? { kind: wanted, text: boxText } : null;

// The web app screen that saves a draft into the account, with the page that made it as the
// campaign. A path inside the web app; `claimUrl` makes it absolute for a plain link.
export const claimPath = (draftId: string, page: string): string => {
  const params = new URLSearchParams({
    utm_source: "fluxo.today",
    utm_medium: "tool",
    utm_campaign: page.replace(/\//g, "-"),
  });
  return `/claim/${encodeURIComponent(draftId)}?${params.toString()}`;
};

export const claimUrl = (appUrl: string, draftId: string, page: string): string => new URL(claimPath(draftId, page), appUrl).href;
