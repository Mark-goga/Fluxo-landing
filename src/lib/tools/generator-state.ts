// The generator's rules that do not touch the page: when the pasted text may be sent, what a
// "make the other kind" press sends, and where "Save to Fluxo" leads. A result always belongs
// to the text in the box: nothing is ever generated from a text the visitor removed.
import { openPath, openUrl } from "@site/lib/catalog/open-link";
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

// The web app screen that saves a result into the account: its code, with the page that made
// it as the campaign (open-link.ts). A path inside the web app; `resultUrl` makes it absolute.
export const resultPath = (code: string, page: string): string => openPath(code, "tool", page);

export const resultUrl = (appUrl: string, code: string, page: string): string => openUrl(appUrl, resultPath(code, page));
