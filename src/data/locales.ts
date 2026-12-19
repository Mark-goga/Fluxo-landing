import type { LocaleKey } from "@kit/config/site";
import type { WebAppAuthCopy } from "@kit/lib/web-app-auth";
import { localeConfig, siteLocales } from "@site/config/locales";
import { landingTexts } from "@site/i18n";

// The kit's view of the site texts: the shapes it renders and every language's home page copy.
// The copy itself is in src/i18n/<code>/landing.ts.
type Link = {
  label: string;
  href: string;
};

type Action = Link & {
  clarityEvent: string;
};

type WhyCard = {
  title: string;
  desc: string;
  image: string;
  imageAlt: string;
};

type FeatureCard = {
  title: string;
  desc: string;
  bg: string;
  imageBg: string;
  sticker: "purple" | "green" | "yellow" | "blue";
  icon: string;
  iconAlt: string;
  image: string;
  imageAlt: string;
};

type PricingFeature = {
  text: string;
  included: boolean;
};

type PricingImage = {
  src: string;
  alt: string;
};

type PricingBillingOption = {
  label: string;
  amount: string;
  period: string;
  note?: string;
  saveLabel?: string;
};

type PricingCard = {
  name: string;
  amount: string;
  period: string;
  description?: string;
  featured: boolean;
  badge?: string;
  /** Image label pinned to the card edge (e.g. the BOOST tag). */
  tag?: PricingImage;
  /** Mascot peeking out from behind the card. */
  mascot?: PricingImage;
  /** Monthly/yearly switch; `amount`/`period` should mirror the monthly option. */
  billing?: {
    ariaLabel: string;
    defaultPlan?: "monthly" | "yearly";
    monthly: PricingBillingOption;
    yearly: PricingBillingOption;
  };
  footnote?: string;
  features: PricingFeature[];
  cta: Action & { variant: "primary" | "secondary" };
};

type FaqItem = {
  question: string;
  answer: string;
};

type FooterColumn = {
  title: string;
  links: Link[];
};

export type LandingContent = {
  key: LocaleKey;
  lang: string;
  path: string;
  ogLocale: string;
  ogLocaleAlternate: string;
  meta: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    twitterTitle: string;
    twitterDescription: string;
  };
  header: {
    homeAria: string;
    nav: Link[];
    languageAria: string;
    cta: Action;
    /** "Log in" into the web app; desktop and mobile menu. */
    signIn?: Action;
  };
  hero: {
    titleHtml: string;
    text: string;
    primaryCta: Action;
    secondaryCta: Action;
    imageAlt: string;
  };
  why: {
    titleHtml: string;
    cards: WhyCard[];
  };
  features: {
    titleHtml: string;
    aiBadge: string;
    streakHtml: string;
    catAlt: string;
    leftCards: FeatureCard[];
    rightCards: FeatureCard[];
    cta: Action;
  };
  pricing: {
    titleHtml: string;
    cards: PricingCard[];
  };
  faq: {
    titleHtml: string;
    items: FaqItem[];
  };
  cta: {
    titleHtml: string;
    placeholder: string;
    submit: Action;
    /** Small line under the call-to-action; omitted when there is nothing to add. */
    noteHtml?: string;
  };
  modal: {
    title: string;
    description: string;
    closeAria: string;
    /** Small line above the store name on each store button. */
    downloadOn: string;
    appStoreLabel: string;
    googlePlayLabel: string;
    /** Legacy email lead-capture fields — unused once storeLinks is set, kept optional
     * so this type stays compatible with landing-kit consumers still on that flow. */
    placeholder?: string;
    submit?: string;
  };
  /** Words of the web app sign-in dialog (landing-kit WebAppAuthDialog). */
  webAppAuth?: WebAppAuthCopy;
  toast: {
    success: string;
    error: string;
  };
  footer: {
    brandAlt: string;
    stores?: { label: string; href: string; icon: string }[];
    socials: { label: string; href: string }[];
    columns: FooterColumn[];
    consentPreferences: string;
    copyright: string;
  };
  structuredData: {
    description: string;
    searchUrlTemplate?: string;
    organization?: {
      logoPath: string;
      sameAs?: string[];
      contactEmail?: string;
    };
    software?: {
      category: string;
      operatingSystem: string;
      offers?: Array<{
        name: string;
        price: string;
        priceCurrency: string;
        description?: string;
      }>;
      aggregateRating?: {
        ratingValue: string;
        ratingCount: string;
      };
    };
  };
  blog: {
    metaTitle: string;
    metaDescription: string;
    subtitle: string;
    ui: {
      title: string;
      subtitle: string;
      breadcrumbHome: string;
      breadcrumbBlog: string;
      tableOfContents: string;
      searchPlaceholder: string;
      searchAriaLabel: string;
      featuredTag: string;
      articleSingular: string;
      articlePlural: string;
      countSuffix: string;
      matchedFor: string;
      readMoreLabel: string;
      emptyTitle: string;
      emptyBody: string;
      emptyClear: string;
    };
  };
};

export const landingContent = landingTexts satisfies Record<LocaleKey, LandingContent>;

export const localeMeta: Record<LocaleKey, { code: string; name: string }> = localeConfig;

export type LanguageOption = {
  locale: LocaleKey;
  code: string;
  name: string;
  href: string;
};

export const buildLanguageNav = (hrefFor: (locale: LocaleKey) => string): LanguageOption[] =>
  siteLocales.map((locale) => ({
    locale,
    code: localeMeta[locale].code,
    name: localeMeta[locale].name,
    href: hrefFor(locale),
  }));

export const landingLanguageNav = (): LanguageOption[] =>
  buildLanguageNav((locale) => landingContent[locale].path);
