// schema.org objects for the tool pages. No rich result depends on them (FAQ and flashcard
// results are gone for Ukrainian), but they tell search engines what the page is: a free
// learning resource built on the NMT program, or a free web app.
import { absoluteUrl, siteConfig } from "@kit/config/site";

const provider = { "@type": "Organization", name: siteConfig.name, url: absoluteUrl("/") };

type ResourceInput = {
  type: "LearningResource" | "Quiz";
  name: string;
  description: string;
  path: string;
  subject: string;
  resourceTypes: string[];
  basedOn: string;
  dateModified: string;
  inLanguage?: string;
  // The NMT decks name the exam; a deck for school in general passes null and names none.
  educationalLevel?: string | null;
};

export const learningResourceLd = (input: ResourceInput) => ({
  "@type": input.type,
  name: input.name,
  description: input.description,
  url: absoluteUrl(input.path),
  inLanguage: input.inLanguage ?? "uk",
  isAccessibleForFree: true,
  ...(input.educationalLevel === null ? {} : { educationalLevel: input.educationalLevel ?? "НМТ" }),
  learningResourceType: input.resourceTypes,
  about: { "@type": "Thing", name: input.subject },
  isBasedOn: input.basedOn,
  dateModified: input.dateModified,
  provider,
});

type AppInput = { name: string; description: string; path: string; inLanguage: string };

export const webApplicationLd = (input: AppInput) => ({
  "@type": "WebApplication",
  name: input.name,
  description: input.description,
  url: absoluteUrl(input.path),
  inLanguage: input.inLanguage,
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  provider,
});
