import type { SiteLocale } from "@site/config/locales";
import type { RelatedLink } from "@site/data/tools/shared-uk";
import type { AverageCopy, ScoreCopy } from "@site/lib/tools/grades/copy";
import type { RulesId } from "./rules";

export type GradeTool = { kind: "average"; rules: RulesId; copy: AverageCopy } | { kind: "score"; rules: RulesId; copy: ScoreCopy };

export type GradeTable = { id: string; title: string; text: string; columns: string[]; rows: string[][]; note?: string };

export type GradePageContent = {
  locale: SiteLocale;
  path: string;
  metaTitle: string;
  metaDescription: string;
  breadcrumbs: { label: string; href?: string }[];
  titleHtml: string;
  lead: string;
  // The first tool stands on the first screen, the others under it.
  tools: GradeTool[];
  tables: GradeTable[];
  example: { title: string; text: string; steps: { title: string; text: string }[] };
  save: { eyebrow: string; title: string; text: string; cta: string; fineprint: string };
  faqTitle: string;
  faq: { question: string; answer: string }[];
  sources: { title: string; text: string; items: { title: string; text: string; href: string; link: string }[] };
  relatedTitle: string;
  related: RelatedLink[];
};
