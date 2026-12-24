// What the test on /uk/nmt/istoriia-ukrainy/testy/ draws its sets from. It is a file of its own
// because Googlebot reads only the first 2 MB of a page's HTML.
import type { APIRoute } from "astro";
import { decks } from "@site/data/decks";
import { deckCopyUk } from "@site/data/tools/deck-copy-uk";
import { historyTests } from "@site/data/tools/nmt-history-tests";
import { nmtTaskCopyUk } from "@site/data/tools/nmt-tests-copy-uk";
import { nmtQuizLabelsUk, officialCopyUk } from "@site/data/tools/shared-uk";
import type { NmtTestPageData } from "@site/lib/tools/nmt-test-page";

const data: NmtTestPageData = {
  dates: decks.dates,
  persons: decks.persons,
  tests: historyTests,
  copy: nmtTaskCopyUk,
  officialCopy: officialCopyUk,
  trainingLabel: "Тренувальне завдання",
  practice: deckCopyUk,
  quizLabels: nmtQuizLabelsUk,
  letters: ["А", "Б", "В", "Г", "Д"],
};

export const GET: APIRoute = () => Response.json(data);
