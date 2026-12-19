import type { LocaleKey } from "@kit/config/site";
import { aboutPath } from "@site/config/locales";
import { aboutTexts } from "@site/i18n";
import { buildLanguageNav, type LanguageOption } from "./locales";

// A paragraph is a list of runs: plain text, or { b } for a highlighted (bold) phrase.
// Keep the spaces inside the strings — runs are rendered back to back.
export type AboutRun = string | { b: string };
export type AboutParagraph = AboutRun[];

export type AboutContent = {
  metaTitle: string;
  metaDescription: string;
  breadcrumb: string;
  title: string;
  lead: string;
  scrollAria: string;
  storyTitle: string;
  story: AboutParagraph[];
  builtTitle: string;
  gallery: { prev: string; next: string; alts: [string, string, string] };
  journey: AboutParagraph[];
  whyTitle: string;
  why: AboutParagraph[];
  peopleQuote: string;
  peopleLabel: string;
  // Job titles use non-breaking spaces (\u00a0) so they wrap as a whole, never mid-title.
  founders: [{ name: string; role: string }, { name: string; role: string }];
};

export { aboutPath };

/** Language switcher for the About page: each option stays on About, in that language. */
export const aboutLanguageNav = (): LanguageOption[] => buildLanguageNav(aboutPath);

export const aboutContent: Record<LocaleKey, AboutContent> = aboutTexts;
