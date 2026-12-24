import { appStoreListing, storeLinks } from "./stores";

// Fluxo's own social accounts: the footer icons in every language and part of `sameAs`.
export const socialProfiles = {
  tiktok: "https://www.tiktok.com/@fluxo_today",
  instagram: "https://www.instagram.com/fluxo_education/",
  youtube: "https://www.youtube.com/@fluxo_education",
  facebook: "https://www.facebook.com/fluxo.education",
};

// The footer's social links. The kit picks the icon by the label, so it stays the network's name.
export const footerSocials = [
  { label: "TikTok", href: socialProfiles.tiktok },
  { label: "Instagram", href: socialProfiles.instagram },
  { label: "YouTube", href: socialProfiles.youtube },
  { label: "Facebook", href: socialProfiles.facebook },
];

// Public profiles of Fluxo elsewhere, rendered as `sameAs` on the Organization so Google
// ties the brand name to this site. Add a directory listing only once its page is live
// (`pnpm listings:check` in the monorepo prints the confirmed ones).
export const brandProfiles = [
  appStoreListing,
  storeLinks.googlePlay,
  socialProfiles.tiktok,
  socialProfiles.instagram,
  socialProfiles.youtube,
  socialProfiles.facebook,
  "https://www.producthunt.com/products/fluxo-5",
  "https://www.indiehackers.com/product/fluxo-3",
  "https://www.uneed.best/tool/fluxo",
  "https://fazier.com/launches/fluxo-learn-remember",
  "https://twelve.tools/fluxo-today",
  "https://www.crunchbase.com/organization/fluxo-822a",
  "https://osyo.app/product/fluxo-konspekti-j-fleshkartki",
];
