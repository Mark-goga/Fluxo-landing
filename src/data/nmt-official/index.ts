import { isTestFile } from "./files";
import { officialTestSchema, type OfficialTest } from "./schema";

// Every official test is checked against the schema when the site builds (scripts/nmt/import.ts
// writes these files from УЦОЯО's publications).
const files = import.meta.glob<{ default: unknown }>("./*-*.json", { eager: true });

const VARIANT_ORDER: Record<OfficialTest["variant"], number> = { "1": 0, "2": 1, demo: 2 };

export const officialTests: OfficialTest[] = Object.entries(files)
  .filter(([path]) => isTestFile(path))
  .map(([, file]) => officialTestSchema.parse(file.default))
  .sort((a, b) => b.year - a.year || VARIANT_ORDER[a.variant] - VARIANT_ORDER[b.variant]);

export const officialYears = (subject: OfficialTest["subject"]): number[] =>
  [...new Set(officialTests.filter((test) => test.subject === subject).map((test) => test.year))].sort((a, b) => b - a);

export const officialTestsOf = (subject: OfficialTest["subject"], year: number): OfficialTest[] =>
  officialTests.filter((test) => test.subject === subject && test.year === year);
