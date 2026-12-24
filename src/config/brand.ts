import type { BrandTokens } from "@kit/config/site";
import { appStoreId } from "./stores";

// Fluxo brand tokens — visual/asset paths owned by the landing, not the kit.
// Every landing implements this at `@site/config/brand.ts`.
export const brandTokens: BrandTokens = {
  themeColor: "#4C27E3",
  themeColorDark: "#0A0716",
  trackingGlobal: "fluxoTrack",
  faviconPath: "assets/favicon.png",
  faviconDarkPath: "assets/favicon-dark.png",
  ogImagePath: "/assets/Photo_herosection_NEW.png",
  heroImagePath: "assets/Photo_herosection_NEW.webp",
  googleFontsUrl:
    "https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wght@8..144,100..900&display=swap",
  logoPath: "assets/logo-fluxo.png",
  twitterSite: "@fluxo_app",
  twitterCreator: "@fluxo_app",
  appStoreId,
  footerBadges: [
    {
      href: "https://fazier.com",
      imageUrl: "https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=dark",
      imageUrlLight: "https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light",
      alt: "Fazier badge",
      width: 120,
    },
    {
      href: "https://tinylaunch.com",
      imageUrl: "https://tinylaunch.com/tinylaunch_badge_launching_soon.svg",
      alt: "TinyLaunch Badge",
      width: 168,
    },
    {
      href: "https://twelve.tools",
      imageUrl: "https://twelve.tools/badge0-dark.svg",
      imageUrlLight: "https://twelve.tools/badge0-light.svg",
      alt: "Featured on Twelve Tools",
      width: 189,
    },
    {
      href: "https://smollaunch.com",
      imageUrl: "https://smollaunch.com/badges/featured-dark.svg",
      imageUrlLight: "https://smollaunch.com/badges/featured.svg",
      alt: "Fluxo — Featured on Smol Launch",
      width: 180,
    },
    {
      href: "https://startupbase.io",
      imageUrl: "https://statics.startupbase.io/site/badges/launched-on-sb-dark.svg",
      imageUrlLight: "https://statics.startupbase.io/site/badges/launched-on-sb.svg",
      alt: "Launched on StartupBase",
      width: 165,
    },
    {
      href: "https://launchigniter.com/product/fluxo?ref=badge-fluxo",
      imageUrl: "https://launchigniter.com/api/badge/fluxo?theme=dark",
      imageUrlLight: "https://launchigniter.com/api/badge/fluxo?theme=light",
      alt: "Fluxo — Featured on LaunchIgniter",
      width: 212,
    },
    {
      href: "https://www.productlaunchify.com/projects/fluxo",
      imageUrl: "https://www.productlaunchify.com/images/badges/powered-by-dark.svg",
      imageUrlLight: "https://www.productlaunchify.com/images/badges/powered-by-light.svg",
      alt: "Featured on Product Launchify",
      width: 231,
    },
    {
      href: "https://www.indietools.app/products/fluxo",
      imageUrl: "https://www.indietools.app/badges/listed-on-indietools-dark.png",
      imageUrlLight: "https://www.indietools.app/badges/listed-on-indietools-light.png",
      alt: "Listed on IndieTools",
      width: 176,
    },
  ],
};
