// The file of one official test in this folder ("math-2026-2.json"); other JSON here (the list
// of reader gaps) is not a test.
export const TEST_FILE = /^[a-z]+-\d{4}-(1|2|demo)\.json$/;

export const isTestFile = (path: string): boolean => TEST_FILE.test(path.split("/").at(-1) ?? "");
