// The official exams whose tests the site shows task by task. An exam is a folder of test files
// (one JSON a test, checked by officialTestSchema) and the page that shows a year of its tests.
// The data tests and the end-to-end check of the pages (tests/e2e) go over every exam listed
// here, so an exam added here is checked from its first page on.
import { officialPath } from "./tools/nmt-subjects-uk";
import type { OfficialTest } from "./nmt-official/schema";

export type OfficialExam = {
  id: string;
  // The folder of the exam's test files, from the project root.
  dataDir: string;
  // The page that shows the test, with every task on it under officialTaskId.
  pageOf: (test: OfficialTest) => string;
};

// The id of a task's card on its page, the anchor the page's links go to.
export const officialTaskId = (test: Pick<OfficialTest, "slug">, number: number) => `${test.slug}-${number}`;

export const OFFICIAL_EXAMS: readonly OfficialExam[] = [
  { id: "nmt", dataDir: "src/data/nmt-official", pageOf: (test) => officialPath(test.subject, test.year) },
];
