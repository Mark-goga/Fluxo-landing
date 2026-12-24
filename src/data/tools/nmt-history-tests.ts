import { officialTests } from "@site/data/nmt-official";
import type { OfficialTest } from "@site/data/nmt-official/schema";

export const historyTests: OfficialTest[] = officialTests.filter((test) => test.subject === "history");

export const HISTORY_TESTS_DATA_PATH = "/uk/nmt/istoriia-ukrainy/testy.json";
