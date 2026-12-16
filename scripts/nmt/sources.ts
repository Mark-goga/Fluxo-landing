// Where each official test comes from; every one is УЦОЯО's own publication, and `page` is the
// web page that publishes the file (npm run nmt:links checks that it still links it).
// - Variants 1 and 2: the two test variants of each year in УЦОЯО's report, volume II. Variant 1
//   is the one the report analyses (with the participants' answers), variant 2 a second one
//   (keys only; up to 2025 with the participants' answers too). `file` is the subject's pages of
//   the report as the Lviv regional centre (ЛРЦОЯО) publishes them on its page of past tests;
//   for 2026 the volume itself with `pages`.
// - Demo: the demonstration variant УЦОЯО publishes before each year's test, with answers.
// History is transcribed as text (parse-tasks.ts); every other subject is kept as the printed
// page (scan-tasks.ts), because formulas, stress marks and underlined letters do not survive a
// PDF's text layer.
import type { NmtSubject } from "../../src/data/nmt-official/subjects";
import type { Script } from "./scan-tasks";

export type OfficialVariant = "1" | "2" | "demo";

export type OfficialSource = {
  subject: NmtSubject;
  year: number;
  variant: OfficialVariant;
  title: string;
  file: string;
  page: string;
  report?: string;
  pages?: [number, number];
  // Text transcription: how many tasks the parser must find. Scans count the report's tables.
  expected?: number;
  mode: "text" | "scan";
  script: Script;
};

const TP = "https://testportal.gov.ua";
const UPLOADS = `${TP}/wp-content/uploads`;
const LV_PAGE = "https://lv.testportal.gov.ua/?page_id=229";
const ARCHIVE = "https://lv.testportal.gov.ua/wp-content/arhiv";
const DEMO_PAGE = `${TP}/demonstratsijni-varianty-nmt-2026/`;
const REPORT_2026 = `${UPLOADS}/2026/09/NMT_2026_Zvit-Tom_II-.pdf`;
const REPORT: Record<number, { file: string; page: string }> = {
  2026: { file: REPORT_2026, page: `${TP}/zvity-dani-2026/` },
  2025: { file: `${UPLOADS}/2025/09/NMT_2025-Zvit-Tom_II__.pdf`, page: `${TP}/zvity-dani-2025/` },
  2024: { file: `${UPLOADS}/2024/09/Zvit-NMT_2024-Tom_2_red.pdf`, page: `${TP}/zvity-dani-2024/` },
  2023: { file: `${UPLOADS}/2023/08/ZVIT-NMT_2023-Tom_2.pdf`, page: `${TP}/zvity-dani-7/` },
  2022: { file: `${UPLOADS}/2023/02/Zvit_NMT_2022_na-sajt.pdf`, page: `${TP}/zvity-dani-5/` },
};

// The subject's file name in ЛРЦОЯО's archive, by year ("2025/2025_mat-1.pdf").
const ARCHIVE_CODE: Record<NmtSubject, Partial<Record<number, string>>> = {
  history: { 2025: "his", 2024: "hist", 2023: "hist" },
  ukrainian: { 2025: "ukr", 2024: "ukr", 2023: "ukr" },
  math: { 2025: "mat", 2024: "mat", 2023: "mat" },
  english: { 2025: "eng", 2024: "eng", 2023: "eng" },
  german: { 2025: "ger", 2024: "deut", 2023: "deut" },
  french: { 2025: "fran", 2024: "fran", 2023: "fran" },
  spanish: { 2025: "isp", 2024: "isp", 2023: "isp" },
  biology: { 2025: "bio", 2024: "bio", 2023: "bio" },
  chemistry: { 2025: "chem", 2024: "chim", 2023: "chim" },
  physics: { 2025: "fiz", 2024: "fiz", 2023: "fiz" },
  geography: { 2025: "geo", 2024: "geo" },
  literature: { 2025: "ulit", 2024: "ulit" },
};
const ARCHIVE_2022: Partial<Record<NmtSubject, string>> = { history: "his", ukrainian: "ukr", math: "mat" };

// The subject's pages of the 2026 report, volume II: variant 1 in part 3, variant 2 in part 4
// (no second Spanish variant was published).
const PAGES_2026: Record<NmtSubject, { "1": [number, number]; "2"?: [number, number] }> = {
  ukrainian: { "1": [14, 24], "2": [256, 264] },
  math: { "1": [34, 41], "2": [265, 271] },
  history: { "1": [52, 70], "2": [272, 285] },
  english: { "1": [79, 90], "2": [286, 292] },
  german: { "1": [99, 108], "2": [293, 300] },
  french: { "1": [117, 128], "2": [301, 308] },
  spanish: { "1": [137, 148] },
  biology: { "1": [158, 169], "2": [309, 319] },
  physics: { "1": [181, 188], "2": [320, 325] },
  chemistry: { "1": [199, 207], "2": [326, 333] },
  geography: { "1": [220, 232], "2": [334, 346] },
  literature: { "1": [243, 254], "2": [347, 356] },
};

// Demonstration variants and the page that publishes each one.
const DEMO: Record<NmtSubject, Partial<Record<number, { file: string; page?: string }>>> = {
  history: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_istoriya-Ukrayiny_demo.pdf` },
    2025: { file: `${UPLOADS}/2024/12/NMT_2025_Istoriya_demo_sajt.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Ist_Ukr-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Istoriya-Ukrayiny_demo_kor.pdf` },
  },
  ukrainian: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_ukrayinska-mova_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Ukr_mova-Demo_cajt.pdf` },
    2023: { file: `${UPLOADS}/2023/02/NMT-2023_Ukrayinska-mova_demo.pdf`, page: `${TP}/ukrayinska-mova-2023/` },
  },
  math: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_matematyka_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Matematyka-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Matematyka_demo-1.pdf`, page: `${TP}/matematyka-2023/` },
  },
  english: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_anglijska-mova_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Angl_mova-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Anglijska-mova_demo-1.pdf`, page: `${TP}/inozemni-movy-2023/` },
  },
  german: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_nimetska-mova_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Nimets_mova-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Nimetska-mova_demo.pdf`, page: `${TP}/inozemni-movy-2023/` },
  },
  french: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_frantsuzka-mova_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Frants_mova-Demo_cajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Frantsuzka-mova_demo.pdf`, page: `${TP}/inozemni-movy-2023/` },
  },
  spanish: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_ispanska-mova_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Ispan_mova-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023-Ispan_mova_demo.pdf` },
  },
  biology: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_biologiya_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Biologiya-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Biologiya_demo-1.pdf`, page: `${TP}/biologiya-2023/` },
  },
  chemistry: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_himiya_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Himiya-Demo_sajt.pdf` },
    2023: { file: `${UPLOADS}/2023/03/NMT_2023_Himiya_demo.pdf` },
  },
  physics: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_fizyka_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024_Fizyka_Demo_sajt.pdf` },
  },
  geography: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_geografiya_demovariant.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Geografiya-Demo_sajt.pdf` },
  },
  literature: {
    2026: { file: `${UPLOADS}/2026/01/NMT-2026_ukrayinska-literatura_demo.pdf` },
    2024: { file: `${UPLOADS}/2024/02/NMT_2024-Ukr_lit-Demo_na-sajt.pdf` },
  },
};

const LATIN: NmtSubject[] = ["english", "german", "french", "spanish"];
const YEARS = [2026, 2025, 2024, 2023, 2022];

const base = (subject: NmtSubject) => ({
  subject,
  mode: subject === "history" ? ("text" as const) : ("scan" as const),
  script: LATIN.includes(subject) ? ("latin" as const) : ("cyrillic" as const),
  // The history parser counts tasks itself; NMT-2022 had 20 history tasks.
  ...(subject === "history" ? { expected: 30 } : {}),
});

const sourcesOf = (subject: NmtSubject): OfficialSource[] =>
  YEARS.flatMap((year): OfficialSource[] => {
    const report = REPORT[year];
    const variants: OfficialSource[] = [];
    const variant = (number: "1" | "2", file: string, page: string, pages?: [number, number]): OfficialSource => ({
      ...base(subject),
      year,
      variant: number,
      title: `НМТ-${year}, варіант ${number}`,
      file,
      page,
      ...(report ? { report: report.file } : {}),
      ...(pages ? { pages } : {}),
    });
    if (year === 2026) {
      const pages = PAGES_2026[subject];
      variants.push(variant("1", REPORT_2026, REPORT[2026]?.page ?? "", pages["1"]));
      if (pages["2"]) variants.push(variant("2", REPORT_2026, REPORT[2026]?.page ?? "", pages["2"]));
    } else if (year === 2022) {
      const code = ARCHIVE_2022[subject];
      if (code)
        variants.push({
          ...variant("1", `${ARCHIVE}/2022/2022-${code}.pdf`, LV_PAGE),
          title: "НМТ-2022",
          ...(subject === "history" ? { expected: 20 } : {}),
        });
    } else {
      const code = ARCHIVE_CODE[subject][year];
      if (code) (["1", "2"] as const).forEach((number) => variants.push(variant(number, `${ARCHIVE}/${year}/${year}_${code}-${number}.pdf`, LV_PAGE)));
    }
    const demo = DEMO[subject][year];
    if (demo)
      variants.push({
        ...base(subject),
        year,
        variant: "demo",
        title: `НМТ-${year}, демоваріант`,
        file: demo.file,
        page: demo.page ?? DEMO_PAGE,
      });
    return variants;
  });

const SUBJECT_ORDER: NmtSubject[] = [
  "history",
  "ukrainian",
  "math",
  "english",
  "literature",
  "biology",
  "geography",
  "physics",
  "chemistry",
  "german",
  "french",
  "spanish",
];

export const officialSources: OfficialSource[] = SUBJECT_ORDER.flatMap(sourcesOf);

export const slugOf = (source: Pick<OfficialSource, "subject" | "year" | "variant">) => `${source.subject}-${source.year}-${source.variant}`;
