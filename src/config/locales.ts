import type { KitLocale } from "@kit/config/site";

// The languages of fluxo.today. Each one has its home, About and Download pages; the kit builds
// the sitemap, hreflang and the language switcher from this list only.
export const siteLocales = ["en", "uk", "es", "de", "fr", "pl"] as const satisfies readonly KitLocale[];

// The languages with a blog: only these get a blog index, an RSS feed and blog hreflang.
export const blogLocales = ["en", "uk", "es", "de"] as const satisfies readonly (typeof siteLocales)[number][];
