import assert from "node:assert/strict";
import { describe, it } from "node:test";
import dates from "../../data/decks/nmt-history-dates.json";
import { dateLabel, yearsLabel } from "./date-label";

const plain = (text: string) => text.replace(/\u00a0/g, " ");

describe("dateLabel", () => {
  it("writes a year, a span of years and a decade", () => {
    assert.equal(plain(dateLabel("882")), "882 р.");
    assert.equal(plain(dateLabel("945–964")), "945–964 рр.");
    assert.equal(plain(dateLabel("1830-ті")), "1830-ті рр.");
    assert.equal(plain(dateLabel("кінець 1950-х")), "кінець 1950-х рр.");
    assert.equal(plain(dateLabel("1944–1950-ті")), "1944–1950-ті рр.");
  });

  it("puts the month before the year", () => {
    assert.equal(plain(dateLabel("1651, червень–липень")), "червень–липень 1651 р.");
    assert.equal(plain(dateLabel("24 серпня 1991")), "24 серпня 1991 р.");
    assert.equal(plain(dateLabel("листопад 2004 – січень 2005")), "листопад 2004 р. – січень 2005 р.");
    assert.equal(plain(dateLabel("20 лютого – 18 березня 2014")), "20 лютого – 18 березня 2014 р.");
  });

  it("leaves centuries as they are and marks every other date of the deck", () => {
    assert.equal(dateLabel("VI–VII ст."), "VI–VII ст.");
    dates.topics
      .flatMap((topic) => topic.items)
      .forEach((item) => assert.match(plain(dateLabel(item.front)), /( рр?\.| ст\.| н\. е\.)$/, item.front));
  });
});

describe("yearsLabel", () => {
  it("marks the years at the end of a person's note", () => {
    assert.equal(plain(yearsLabel("князь, 882–912")), "князь, 882–912 рр.");
    assert.equal(plain(yearsLabel("полковник, пом. 1648")), "полковник, пом. 1648 р.");
    assert.equal(yearsLabel("князі, IX ст."), "князі, IX ст.");
  });
});
