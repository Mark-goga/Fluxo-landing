// The store buttons of every group of SEO pages, as a phone gets them: the button of the phone's own
// store leads through the page's /go link, which counts the click. Only the built site is opened, no
// live link is followed (that is `npm run links:check`). The pages are found in dist/.
import { devices, expect, test } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIST = join(process.cwd(), "dist");

const campaigns = new Map(
  readdirSync(DIST, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith("index.html"))
    .sort((a, b) => b.length - a.length)
    .flatMap((file) => {
      const slug = /<html\b[^>]*\sdata-seo-campaign="([^"]+)"/i.exec(readFileSync(join(DIST, file), "utf8"))?.[1];
      return slug ? [[slug, `/${file.replace(/index\.html$/, "")}`] as const] : [];
    }),
);

const phones = [
  { name: "iPhone", userAgent: devices["iPhone 15"].userAgent, bareStore: "apps.apple.com" },
  { name: "Android", userAgent: devices["Pixel 7"].userAgent, bareStore: "play.google.com" },
];

test.skip(({ isMobile }) => !isMobile, "phones only");

test("dist has SEO pages", () => {
  expect(campaigns.size).toBeGreaterThan(30);
});

phones.forEach(({ name, userAgent, bareStore }) => {
  test.describe(name, () => {
    test.use({ userAgent });

    campaigns.forEach((path, slug) => {
      test(`${slug} on ${path}`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator(`a[href$="/go/${slug}/"]`)).not.toHaveCount(0);
        await expect(page.locator(`a[href*="${bareStore}"]:not([data-store-source])`)).toHaveCount(0);
      });
    });
  });
});
