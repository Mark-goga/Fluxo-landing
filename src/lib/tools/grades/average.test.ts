import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { gradeRules } from "../../../data/tools/grades/rules";
import { average, finalGrade, isBorderline, neededGrade, outcomes, parseGrade, possibleGrades, suggestedGoal, type CalcTask, type Grade, type Settings } from "./average";
import { averageLabel } from "./format";
import { calculatorSchema, initialTask, readingOf, restored, withAdded, withChanged } from "./state";

const [subject, report, course] = gradeRules.de.tasks;
const equal: Settings = { shares: [1, 1], tendency: 0, halfTo: "worse" };
const grade = (value: number, weight = 1, mark?: "+" | "-"): Grade => ({ value, weight, ...(mark ? { mark } : {}) });

// The Dutch, Polish and Norwegian shapes the same engine has to carry, without their pages.
const decimals: CalcTask = {
  id: "decimals",
  scale: { better: "higher", min: 1, max: 10, keys: [], tendencies: [], typedStep: 0.1 },
  groups: ["all"],
  shares: [[1]],
  weights: [1, 2, 3],
  rounds: null,
  goals: [8, 7, 6, 5.5],
  sample: [[]],
};
const weighted: CalcTask = {
  id: "weighted",
  scale: { better: "higher", min: 1, max: 6, keys: [6, 5, 4, 3, 2, 1], tendencies: [{ plus: 0.5, minus: 0.25 }] },
  groups: ["all"],
  shares: [[1]],
  weights: [1, 2, 3, 4, 5],
  rounds: "better",
  goals: [6, 5, 4, 3, 2],
  sample: [[]],
};

describe("grade average", () => {
  it("counts the example of the German page", () => {
    const written = [grade(3), grade(2, 1, "-")];
    const oral = [grade(3, 1, "+")];
    assert.equal(average(subject, [written, oral], equal), 2.675);
    assert.equal(finalGrade(subject, 2.675, "worse"), 3);
    assert.deepEqual(neededGrade(subject, [written, oral], equal, { group: 0, weight: 1, goal: 2 }), { kind: "need", grade: grade(1, 1, "-") });
    assert.equal(averageLabel(average(subject, [[...written, grade(2, 1, "+")], oral], equal) ?? 0, "de-DE"), "2,52");
  });

  it("weighs a grade inside its group and the groups by their shares", () => {
    assert.equal(average(report, [[grade(2), grade(3), grade(1, 2)]], { ...equal, shares: [1] }), 1.75);
    assert.equal(average(subject, [[grade(2)], [grade(5)]], { ...equal, shares: [2, 1] }), 3);
  });

  it("gives the share of a group without grades to the other, and no average without grades", () => {
    assert.equal(average(subject, [[grade(2)], []], equal), 2);
    assert.equal(average(subject, [[], []], equal), null);
    assert.equal(average(subject, [[grade(2)], [grade(4)]], { ...equal, shares: [0, 100] }), 4);
  });

  it("sends exactly half where the visitor says, on both kinds of scale", () => {
    assert.equal(finalGrade(subject, 2.5, "worse"), 3);
    assert.equal(finalGrade(subject, 2.5, "better"), 2);
    assert.equal(finalGrade(course, 10.5, "better"), 11);
    assert.equal(finalGrade(course, 10.5, "worse"), 10);
    assert.equal(finalGrade(subject, 0.7, "worse"), 1);
    assert.equal(finalGrade(report, 2.13, "worse"), 2.13);
  });

  it("knows the border between two grades", () => {
    assert.deepEqual([2.39, 2.4, 2.5, 2.6, 2.61].map((value) => isBorderline(subject, value)), [false, true, true, true, false]);
    assert.equal(isBorderline(subject, 0.7), false);
    assert.equal(isBorderline(report, 2.5), false);
  });

  it("needs exactly the worst grade that still reaches the goal, whatever was entered", () => {
    const values = [1, 2, 3, 4, 5, 6];
    values.forEach((first) =>
      values.forEach((second) =>
        [1, 2, 3, 4, 5].forEach((goal) =>
          [0.5, 1, 2].forEach((weight) => {
            const groups = [[grade(first)], [grade(second)]];
            const next = { group: 0, weight, goal };
            const reaches = (candidate: Grade) =>
              finalGrade(subject, average(subject, [[...groups[0], { ...candidate, weight }], groups[1]], equal) ?? 9, "worse") <= goal;
            const all = possibleGrades(subject.scale, 0, weight);
            const need = neededGrade(subject, groups, equal, next);
            const reached = all.filter(reaches);
            assert.equal(need.kind, reached.length === 0 ? "impossible" : reached.length === all.length ? "safe" : "need");
            if (need.kind !== "impossible") assert.deepEqual(need.grade, reached.at(-1));
          }),
        ),
      ),
    );
  });

  it("shows what every plain grade leads to, best first", () => {
    const cells = outcomes(subject, [[grade(3), grade(2, 1, "-")], [grade(3, 1, "+")]], equal, { group: 0, weight: 1, goal: 2 });
    assert.deepEqual(cells.map(({ grade: { value }, final, reached }) => [value, final, reached]), [[1, 2, true], [2, 3, false], [3, 3, false], [4, 3, false], [5, 3, false], [6, 3, false]]);
  });

  it("suggests the next better goal and stays at the best", () => {
    assert.equal(suggestedGoal(subject, 3), 2);
    assert.equal(suggestedGoal(subject, 1), 1);
    assert.equal(suggestedGoal(course, 10), 11);
    assert.equal(suggestedGoal(course, 15), 15);
  });

  it("carries the scales of other countries", () => {
    const dutch: Settings = { shares: [1], tendency: 0, halfTo: "worse" };
    assert.equal(average(decimals, [[grade(5.2), grade(6.8, 2)]], dutch), 6.266667);
    assert.deepEqual(neededGrade(decimals, [[grade(5)]], dutch, { group: 0, weight: 1, goal: 5.5 }), { kind: "need", grade: grade(6) });
    assert.equal(neededGrade(decimals, [[grade(1), grade(1)]], dutch, { group: 0, weight: 1, goal: 8 }).kind, "impossible");
    assert.equal(average(weighted, [[grade(4, 1, "+"), grade(5, 1, "-")]], dutch), 4.625);
    assert.equal(finalGrade(weighted, 4.5, "better"), 5);
  });
});

describe("typed grades", () => {
  it("reads what a pupil writes and refuses the rest", () => {
    assert.deepEqual(parseGrade("2,5", subject.scale), grade(2.5));
    assert.deepEqual(parseGrade(" 2- ", subject.scale), grade(2, 1, "-"));
    assert.deepEqual(parseGrade("3−", subject.scale), grade(3, 1, "-"));
    assert.deepEqual(parseGrade("1+", subject.scale), grade(1, 1, "+"));
    ["", "0", "7", "6-", "2,5+", "abc", "-2", "2,5,5"].forEach((text) => assert.equal(parseGrade(text, subject.scale), null, text));
    assert.equal(parseGrade("10,5", course.scale), null);
  });

  it("never shows the half when the average is not the half", () => {
    assert.equal(averageLabel(2.5, "de-DE"), "2,50");
    assert.equal(averageLabel(2.4967, "de-DE"), "2,496");
    assert.equal(averageLabel(2.5033, "de-DE"), "2,504");
    assert.equal(averageLabel(2.675, "de-DE"), "2,68");
  });
});

describe("what the visitor entered", () => {
  it("starts from the example and drops it at the first own grade", () => {
    const start = initialTask(subject);
    assert.equal(readingOf(subject, start)?.average, 2.675);
    const own = withAdded(subject, start, 1, grade(1));
    assert.deepEqual(own.grades, [[], [grade(1)]]);
    assert.deepEqual(withChanged(subject, own, 1, 0, null).grades, [[], []]);
    assert.equal(readingOf(subject, withChanged(subject, own, 1, 0, null)), null);
  });

  it("restores a saved state and refuses one that no longer fits the rules", () => {
    const saved = { task: "course", tasks: { subject: withAdded(subject, initialTask(subject), 0, grade(2)), course: { ...initialTask(course), grades: [[grade(16)], []] } } };
    const state = restored(gradeRules.de.tasks, calculatorSchema.parse(JSON.parse(JSON.stringify(saved))));
    assert.equal(state.task, "course");
    assert.deepEqual(state.tasks.subject.grades, [[grade(2)], []]);
    assert.equal(state.tasks.course.grades, null);
    assert.equal(restored(gradeRules.de.tasks, { task: "gone", tasks: {} }).task, "subject");
    assert.equal(restored(gradeRules.de.tasks, null).tasks.report.grades, null);
  });
});
