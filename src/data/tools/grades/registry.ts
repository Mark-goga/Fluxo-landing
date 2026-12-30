import type { SiteLocale } from "@site/config/locales";

// Grade calculator pages. The rules differ in every country, so these pages are never each other's
// translations. Nothing here may need the build (import.meta): `npm run links:publish` reads it too.
export type GradePageEntry = {
  path: string;
  locale: SiteLocale;
  // Its /go link: a published slug never changes.
  slug: string;
  note: string;
  footerLabel: string;
  priority: string;
  cover: string;
  coverAlt: string;
};

export const gradePagePaths = {
  deAverage: "/de/notenrechner/",
  dePoints: "/de/notenpunkte-in-noten/",
} as const;

export const gradePageEntries: readonly GradePageEntry[] = [
  {
    path: gradePagePaths.deAverage,
    locale: "de",
    slug: "s-fx-calc-de",
    note: "Grade calculator · de",
    footerLabel: "Notenrechner",
    priority: "0.8",
    cover: "tool-calc-de",
    coverAlt: "Notenrechner: Durchschnitt 2,68 und die Note, die in der nächsten Arbeit nötig ist",
  },
  {
    path: gradePagePaths.dePoints,
    locale: "de",
    slug: "s-fx-points-de",
    note: "Points and percent to grades · de",
    footerLabel: "Notenpunkte in Noten",
    priority: "0.8",
    cover: "tool-points-de",
    coverAlt: "Notenpunkte in Noten: 11 Punkte sind eine 2",
  },
];
