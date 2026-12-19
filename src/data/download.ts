import type { LocaleKey } from "@kit/config/site";
import type { DownloadApp, DownloadContent } from "@kit/lib/download";
import { storeLinks, webAppLinks } from "@site/config/stores";
import { downloadTexts } from "@site/i18n";

// Copy for the kit's Download page. Facts (iOS version, iPad, Boost) come from the App
// Store listing; keep them in step when the listing changes.
export const downloadApp: DownloadApp = {
  name: "Fluxo",
  applicationCategory: "EducationalApplication",
  links: {
    ios: storeLinks.appStore,
    android: storeLinks.googlePlay,
    web: webAppLinks.signUp,
  },
  iosMinVersion: "16.4",
};

export const downloadContent: Record<LocaleKey, DownloadContent> = downloadTexts;
