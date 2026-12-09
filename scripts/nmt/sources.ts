// Where each official test comes from; every one is УЦОЯО's own publication.
// - Variants 1 and 2: the two test variants of each year in УЦОЯО's report, volume II. Variant 1
//   is the one the report analyses (with the participants' answers), variant 2 a second one
//   (keys only). History sits in the second stage of the test (in 2023, the additional block),
//   so "first/second stage" does not tell the two apart. `file` is the report's history pages as
//   the Lviv regional centre (ЛРЦОЯО) publishes them; for 2026 the volume itself with `pages`.
// - Demo: the demonstration variant УЦОЯО publishes before each year's test, with answers.
export type OfficialVariant = "1" | "2" | "demo";

export type OfficialSource = {
  subject: "history";
  year: number;
  variant: OfficialVariant;
  title: string;
  expected: number;
  file: string;
  report: string;
  pages?: [number, number];
};

const ARCHIVE = "https://lv.testportal.gov.ua/wp-content/arhiv";
const REPORT: Record<number, string> = {
  2026: "https://testportal.gov.ua/wp-content/uploads/2026/09/NMT_2026_Zvit-Tom_II_.pdf",
  2025: "https://testportal.gov.ua/wp-content/uploads/2025/09/NMT_2025-Zvit-Tom_II__.pdf",
  2024: "https://testportal.gov.ua/wp-content/uploads/2024/09/Zvit-NMT_2024-Tom_2_red.pdf",
  2023: "https://testportal.gov.ua/wp-content/uploads/2023/08/ZVIT-NMT_2023-Tom_2.pdf",
  2022: "https://testportal.gov.ua/wp-content/uploads/2023/02/Zvit_NMT_2022_na-sajt.pdf",
};
const DEMO: Record<number, string> = {
  2026: "https://testportal.gov.ua/wp-content/uploads/2026/01/NMT-2026_istoriya-Ukrayiny_demo.pdf",
  2025: "https://testportal.gov.ua/wp-content/uploads/2024/12/NMT_2025_Istoriya_demo_sajt.pdf",
  2024: "https://testportal.gov.ua/wp-content/uploads/2024/02/NMT_2024-Ist_Ukr-Demo_sajt.pdf",
  2023: "https://testportal.gov.ua/wp-content/uploads/2023/03/NMT_2023_Istoriya-Ukrayiny_demo_kor.pdf",
};

const variant = (year: number, number: "1" | "2", file: string, pages?: [number, number]): OfficialSource => ({
  subject: "history",
  year,
  variant: number,
  title: `НМТ-${year}, варіант ${number}`,
  expected: 30,
  file,
  report: REPORT[year] ?? "",
  ...(pages ? { pages } : {}),
});

const demo = (year: number): OfficialSource => ({
  subject: "history",
  year,
  variant: "demo",
  title: `НМТ-${year}, демоваріант`,
  expected: 30,
  file: DEMO[year] ?? "",
  report: DEMO[year] ?? "",
});

export const officialSources: OfficialSource[] = [
  variant(2026, "1", REPORT[2026] ?? "", [52, 70]),
  variant(2026, "2", REPORT[2026] ?? "", [272, 285]),
  demo(2026),
  variant(2025, "1", `${ARCHIVE}/2025/2025_his-1.pdf`),
  variant(2025, "2", `${ARCHIVE}/2025/2025_his-2.pdf`),
  demo(2025),
  variant(2024, "1", `${ARCHIVE}/2024/2024_hist-1.pdf`),
  variant(2024, "2", `${ARCHIVE}/2024/2024_hist-2.pdf`),
  demo(2024),
  variant(2023, "1", `${ARCHIVE}/2023/2023_hist-1.pdf`),
  variant(2023, "2", `${ARCHIVE}/2023/2023_hist-2.pdf`),
  demo(2023),
  { subject: "history", year: 2022, variant: "1", title: "НМТ-2022", expected: 20, file: `${ARCHIVE}/2022/2022-his.pdf`, report: REPORT[2022] ?? "" },
];
