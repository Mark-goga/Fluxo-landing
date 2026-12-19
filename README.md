# Fluxo Landing

Static Astro landing page for Fluxo — a learning app that turns passive reading into active long-term memory.
Built on a multilingual SEO foundation: SEO metadata, hreflang, sitemap, robots.txt, JSON-LD, Open Graph,
Twitter cards, Microsoft Clarity events, and file-friendly static build output.

## Shared code — `landing-kit` submodule

> ⚠️ **Read before editing `landing-kit/`.** The `landing-kit/` directory is a **git submodule** shared with **Dzing** and every future landing. A change committed inside `landing-kit/` and pushed to its `main` will land in every other landing the next time they bump the submodule pointer — and can break their build or their live site.

**Docs (in the kit itself):**

- [`landing-kit/README.md`](./landing-kit/README.md) — overview
- [`landing-kit/docs/ARCHITECTURE.md`](./landing-kit/docs/ARCHITECTURE.md) — layout, boundary, data flow
- [`landing-kit/docs/CONSUMERS.md`](./landing-kit/docs/CONSUMERS.md) — how a landing wires the kit in
- [`landing-kit/docs/CONTRIBUTING.md`](./landing-kit/docs/CONTRIBUTING.md) — **golden rules for shared changes**

**Rules for edits under `landing-kit/`:**

1. **Assume every other landing is watching.** Never hardcode Fluxo copy, brand tokens, env values, or paths in kit code.
2. **Multi-consumer test before push.** Pull the kit change into Dzing (`cd ../dzing-landing && git -C landing-kit checkout <sha> && npm run build`) and eyeball the site. Green Fluxo build alone is not enough.
3. **No renames / no deletions of public exports** (components, layouts, pages, `siteConfig`, `LandingContent` shape, generated API) without a deprecation path and updating every consumer in the same session.
4. **New required env var = update every consumer's `.env.example`, README, and deployment in the same PR.** Optional with a safe default is fine.
5. **Never hand-edit `landing-kit/src/api/generated/**`.** Regenerate via `npm run contracts:generate`.
6. **Submodule pointer bumps go through the consumer repo, not the kit.** Push kit to its own remote first, then in the consumer: `git add landing-kit && git commit`.

Full blast-radius checklist in [`CONTRIBUTING.md`](./landing-kit/docs/CONTRIBUTING.md).

### Working with the submodule

Fresh clone:

```bash
git clone --recurse-submodules <this-repo>
# or, after a plain clone:
git submodule update --init --recursive
```

Pull latest kit:

```bash
git submodule update --remote landing-kit
```

Bump kit to a specific sha:

```bash
cd landing-kit && git fetch origin && git checkout <sha> && cd ..
npm run build   # must be green
git add landing-kit
git commit -m "chore: bump landing-kit to <sha>"
```

The landing is split into purpose-specific sections: header, hero, "Why Fluxo", features, pricing, FAQ, CTA,
and footer. Every text lives in `src/i18n/<language>/`; the languages themselves are listed once in `src/config/locales.ts`.

## What Is Included

- Astro static output, no SSR.
- English main page at `/`.
- Ukrainian page at `/uk/` (fully translated).
- No `/en/` route, because English is already canonical at `/`.
- One folder of texts per language in `src/i18n/<language>/`, one list of languages in `src/config/locales.ts`.
- Environment-driven site config in `src/config/site.ts`.
- Generated `robots.txt` and `sitemap.xml`.
- MDX-generated blog articles with shared editorial callout components.
- Microsoft Clarity loader and `data-clarity-event` click tracking.
- Interactive mobile nav drawer and FAQ accordion in `public/script.js`.
- Post-build relative asset paths (HTML and CSS), so `dist_archive/index.html` can be opened directly in a browser.

## Local Setup

```bash
npm install
```

Create or edit `.env`:

```env
SITE_URL=https://example.com
ASTRO_BASE_PATH=./
SITE_NAME=Landing Template
CLARITY_PROJECT_ID=your_clarity_project_id
HERO_IMAGE_PATH=assets/hero-template.png
SITE_SCRIPT_PATH=script.js
```

Run development server:

```bash
npm run dev
```

Build static files:

```bash
npm run build
```

Preview the build:

```bash
npm run preview
```

The build is written to `dist_archive/`. You can also open `dist_archive/index.html` directly because the build step rewrites local
asset URLs to relative paths.

## Creating A New Landing

1. Update `.env`.
2. Replace `SITE_URL` with the production domain.
3. Replace `SITE_NAME` with the product or brand name.
4. Add the real Microsoft Clarity project id to `CLARITY_PROJECT_ID`.
5. Replace `public/assets/hero-template.png` or point `HERO_IMAGE_PATH` to a new image.
6. Edit a language's texts in `src/i18n/<language>/`.
7. Add new components only when the landing needs more than the current header, hero, and footer.
8. Run `npm run build`.
9. Check `dist_archive/index.html`, `dist_archive/uk/index.html`, `dist_archive/sitemap.xml`, and `dist_archive/robots.txt`.

## File Map

- `src/config/site.ts`  
  Reads required environment variables and defines locale routes.

- `src/config/locales.ts`  
  The one list of the site's languages (`siteLocales`, `blogLocales`) and everything a language needs besides its texts (`localeConfig`).

- `src/i18n/<language>/`  
  Every text of one language: `landing.ts`, `about.ts`, `download.ts`, `generator.ts`, and `deck-ui.ts` + `english-verbs.ts` where the language has the irregular verbs deck. `src/i18n/index.ts` registers each folder; the types make a folder complete.

- `src/data/locales.ts`  
  The text shapes the landing kit renders (`LandingContent`) and the assembled `landingContent` the kit reads.

- `src/layouts/LandingLayout.astro`  
  Owns `<html>`, `<head>`, canonical, hreflang, OG, Twitter cards, JSON-LD, Clarity, CSS, and JS loading.

- `src/components/Header.astro`  
  Logo, primary nav, language switcher, header CTA, and mobile burger drawer.

- `src/components/Hero.astro`  
  First viewport: headline, body copy, CTAs, and hero image.

- `src/components/WhyFluxo.astro`  
  Three problem cards explaining why Fluxo exists.

- `src/components/Features.astro`  
  Feature cards around the central "cat" visual, AI badge, and streak.

- `src/components/Pricing.astro`  
  Three pricing tiers with feature lists.

- `src/components/Faq.astro`  
  Accordion of frequently asked questions.

- `src/components/Cta.astro`  
  Email capture call-to-action.

- `src/components/Footer.astro`  
  Brand, social links, link columns, and copyright.

- `src/pages/index.astro`  
  English main route at `/`.

- `src/pages/uk/index.astro`  
  Ukrainian route at `/uk/`.

- `src/pages/sitemap.xml.ts`  
  Generates sitemap and hreflang alternates from `supportedLocales`.

- `src/pages/robots.txt.ts`  
  Generates robots.txt with the configured sitemap URL.

- `src/content/blog/generated/**/*.{md,mdx}`
  Backend-managed blog corpus. Existing Markdown and MDX are both supported; new posts from the publishing sync are emitted as MDX and may use the documented shared article components.

- `scripts/fix-static-paths.mjs`  
  Rewrites local asset paths in built HTML so static files work from `file://` and regular hosting.

## SEO Checklist

Before deploying a new landing, confirm:

- `SITE_URL` is the final production domain.
- English canonical URL is `SITE_URL/`.
- Ukrainian canonical URL is `SITE_URL/uk/`.
- `sitemap.xml` contains only canonical language routes.
- `hreflang="en"`, `hreflang="uk"`, and `hreflang="x-default"` are present.
- Page title and description are unique per language.
- Open Graph and Twitter metadata match the page intent.
- JSON-LD description matches the actual landing.
- Hero image path exists and is referenced by OG/Twitter image URLs.
- Clarity id is set before production traffic.

## Clarity Events

Any clickable element with `data-clarity-event` is tracked by `public/script.js`.

Example:

```astro
<a class="button" href="#signup" data-clarity-event="hero_signup">
  Join waitlist
</a>
```

Use short, stable event names:

- `hero_primary_click`
- `header_cta_click`
- `pricing_click`
- `signup_submit`

## Adding Another Language

1. Add the code to `KitLocale` in `landing-kit/src/config/site.ts` and fill the kit's word tables (blog list, RSS, Open Graph).
2. Add the code to `siteLocales` and its entry to `localeConfig` in `src/config/locales.ts`.
3. Create `src/i18n/<language>/` with the same files as `src/i18n/en/` and an `index.ts`, then `import * as <language> from "./<language>"` in `src/i18n/index.ts`.
4. The home, About and Download pages come from `src/pages/[locale]/`; nothing to add there.
5. Run `npm run build` and inspect `dist/sitemap.xml`.
Keep one canonical URL per language. Avoid alias routes unless you intentionally need a redirect or compatibility page.

## Guidance For AI Agents

This repository is a landing-page template, not a finished product landing. When adapting it:

- Preserve static Astro output.
- Preserve canonical, hreflang, sitemap, robots.txt, OG, Twitter, JSON-LD, and Clarity behavior.
- Do not introduce duplicated language routes such as `/en/` when `/` is already English.
- Edit content in `src/i18n/<language>/` before changing components.
- Keep components small and purpose-specific.
- Add sections as new components only when the landing needs them.
- Keep `src/layouts/LandingLayout.astro` responsible for SEO and document-level markup.
- Keep environment-specific values in `.env` or deployment environment variables.
- Run `npm run build` after changes and inspect generated HTML.

## Deployment

Deploy the contents of `dist_archive/` to any static host.

For a production domain:

```bash
SITE_URL=https://your-domain.com npm run build
```

If the host injects environment variables, set:

- `SITE_URL`
- `ASTRO_BASE_PATH`
- `SITE_NAME`
- `CLARITY_PROJECT_ID`
- `HERO_IMAGE_PATH`
- `SITE_SCRIPT_PATH`
