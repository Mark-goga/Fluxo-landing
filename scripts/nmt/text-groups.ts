// Biology's "three groups" task as text: three questions, three options 1–3 under each, and one
// digit to choose for every question ("311"). A group is found by its labels, a bold "1", "2", "3"
// set one under another; the three groups stand side by side or one under another. A group's
// question is the lines with italics right above its "1", within its column; an option is its
// label's line and the lines that run on from it, set in from the label. What is left above the
// first question is the task's own text; words printed over a picture go with the picture. The
// drawn arrows and answer boxes under the last options are the answer sheet, not the task. As with
// every other task, the text is used only when every letter and digit printed in the area is in it.
import type { ImagePiece, TextPiece } from "./layout";
import { at, isDecoration, isNoise, type Line } from "./parse-tasks";
import { boxOf, type Box } from "./ink";
import { plainText, richJoin, richJoinLines, richLines, splitRuns, tidy, withoutWholeStyle } from "./rich";
import type { ScannedTask } from "./scan-tasks";
import { difference, inRegions, letters, SYMBOL_FONT, UNREADABLE, withoutNumber } from "./text-tasks";

export type GroupsText = {
  prompt: string;
  images: ImagePiece[];
  groups: { question: string; options: { label: string; text: string; onImage?: boolean }[] }[];
};
export type GroupsResult = { ok: true; task: GroupsText; boxes: Box[] } | { ok: false; reason: string; boxes: Box[] };

const LABELS = ["1", "2", "3"];
// Labels of one column stand within this of each other; a question may start this far left of them.
const SAME_COLUMN = 8;
const LEAD = 32;

const isLabel = (piece: TextPiece) => LABELS.includes(piece.text.trim()) && (piece.runs ?? []).every((run) => run.bold);
const italic = (piece: TextPiece) => (piece.runs ?? []).some((run) => run.italic);
const bottomOf = (piece: { top: number; height: number }) => piece.top + piece.height;
const textOf = (pieces: TextPiece[]) => withoutWholeStyle(tidy(richJoinLines(richLines(pieces).map((line) => richJoin(line.pieces)))));
const inside = (piece: TextPiece, image: ImagePiece) =>
  image.page === piece.page &&
  piece.left + piece.width / 2 > image.left &&
  piece.left + piece.width / 2 < image.left + image.width &&
  piece.top + piece.height / 2 > image.top &&
  piece.top + piece.height / 2 < image.top + image.height;

type Group = { labels: TextPiece[]; column: number };

export const transcribeGroups = (task: ScannedTask, pageTexts: TextPiece[], pageImages: ImagePiece[]): GroupsResult => {
  const images = pageImages.filter((image) => !isDecoration(image) && inRegions(image, task.regions));
  const raw = pageTexts.filter((piece) => !isNoise(piece) && inRegions(piece, task.regions));
  const boxes = [...raw.map(boxOf), ...images.map(boxOf)];
  const fail = (reason: string): GroupsResult => ({ ok: false, reason, boxes });
  const unreadable = raw.find((piece) => UNREADABLE.test(piece.text));
  if (unreadable) return fail(`unreadable character in "${unreadable.text.trim()}"`);
  const symbol = raw.find((piece) => SYMBOL_FONT.test(piece.font ?? "") && /[A-Za-z]/.test(piece.text));
  if (symbol) return fail(`symbol font letter "${symbol.text.trim()}"`);
  const inTask = withoutNumber(splitRuns(raw), task.number).filter((piece) => !images.some((image) => inside(piece, image)));
  // The area may run onto a page where the report's answer table starts; the task ends on the
  // page of its last label.
  const lastPage = Math.max(...inTask.filter(isLabel).map((piece) => piece.page));
  const texts = inTask.filter((piece) => piece.page <= lastPage);

  // The labels in columns, and each column's labels cut into runs of 1, 2, 3 from the top down.
  const labels = texts.filter(isLabel).sort((a, b) => a.left - b.left);
  const columnLefts = labels.reduce<number[]>((lefts, piece) => (lefts.some((left) => Math.abs(left - piece.left) <= SAME_COLUMN) ? lefts : [...lefts, piece.left]), []);
  const columnOfLabel = (piece: TextPiece) => columnLefts.findIndex((left) => Math.abs(left - piece.left) <= SAME_COLUMN);
  const groups: Group[] = [];
  const problems: string[] = [];
  columnLefts.forEach((_, column) => {
    const ordered = labels.filter((piece) => columnOfLabel(piece) === column).sort((a, b) => at(a) - at(b));
    if (ordered.length % 3 !== 0) problems.push(`a column of ${ordered.length} labels`);
    Array.from({ length: Math.floor(ordered.length / 3) }, (_, index) => ordered.slice(index * 3, index * 3 + 3)).forEach((run) => {
      if (run.map((piece) => piece.text.trim()).join("") !== LABELS.join("")) problems.push("labels of a group are not 1, 2, 3");
      groups.push({ labels: run, column });
    });
  });
  if (problems.length) return fail(problems.join("; "));
  if (groups.length !== 3) return fail(`${groups.length} groups of labels`);

  // A piece's column: the last one whose labels stand left of it, less the lead of a question;
  // a piece that reaches into the next column belongs to none (a line across the page).
  const columnOf = (piece: TextPiece) => columnLefts.reduce((found, left, index) => (index > 0 && piece.left >= left - LEAD ? index : found), 0);
  const fits = (piece: TextPiece, column: number) => {
    const next = columnLefts[column + 1];
    return columnOf(piece) === column && (next === undefined || piece.left + piece.width <= next - LEAD + 12);
  };
  const lines: Line[] = richLines(texts.filter((piece) => !groups.some((group) => group.labels.includes(piece))));
  const taken = new Set<TextPiece>(groups.flatMap((group) => group.labels));
  const take = (pieces: TextPiece[]) => {
    pieces.forEach((piece) => taken.add(piece));
    return pieces;
  };
  const height = Math.max(...labels.map((piece) => piece.height));

  const read = groups.map((group) => {
    // An option: the label's line within the column, and the lines right under it that run on,
    // set in from the label and in roman type, before the next label.
    const options = group.labels.map((label, index) => {
      const next = group.labels[index + 1];
      const own: TextPiece[] = [];
      let lastBottom = bottomOf(label);
      lines
        .filter((line) => line.page === label.page && line.top >= label.top - height * 0.6 && (!next || line.top < next.top - height * 0.6))
        .every((line) => {
          const pieces = line.pieces.filter((piece) => !taken.has(piece) && fits(piece, group.column) && piece.left > label.left + 2);
          if (!pieces.length) return true;
          const onLabelLine = Math.abs(line.middle - (label.top + label.height / 2)) < height * 0.6;
          const runsOn = own.length > 0 && Math.min(...pieces.map((piece) => piece.top)) - lastBottom < height * 0.7 && !pieces.some(italic);
          if (!onLabelLine && !runsOn) return false;
          own.push(...pieces);
          lastBottom = Math.max(...pieces.map(bottomOf));
          return true;
        });
      return { label: label.text.trim(), pieces: take(own) };
    });
    return { group, options };
  });
  // The questions, after every option is taken: lines with italics right above the group's "1".
  const withQuestions = read.map(({ group, options }) => {
    const first = group.labels[0];
    const question: TextPiece[] = [];
    let above = first?.top ?? 0;
    [...lines]
      .filter((line) => first && line.page === first.page && line.top < first.top - height * 0.6)
      .sort((a, b) => b.top - a.top)
      .every((line) => {
        const pieces = line.pieces.filter((piece) => !taken.has(piece) && fits(piece, group.column));
        if (!pieces.length) return true;
        // Its first line may stand well above the options (questions side by side start on one
        // line, the short ones end early); its lines are set close together.
        const close = !question.length || above - Math.max(...pieces.map(bottomOf)) < height * 0.6;
        if (!close || !pieces.some(italic)) return false;
        question.push(...pieces);
        above = Math.min(...pieces.map((piece) => piece.top));
        return true;
      });
    return { group, options, question: take(question) };
  });
  if (withQuestions.some((group) => !group.question.length)) return fail("a group without its question");
  // An option that is only its number names a mark on the task's picture ("Якою цифрою позначено…").
  const empty = withQuestions.flatMap((group) => group.options).find((option) => !option.pieces.length);
  if (empty && !images.length) return fail(`option ${empty.label} of a group is empty`);

  // The rest is the task's own text, above every question.
  const questionsTop = Math.min(...withQuestions.flatMap((group) => group.question.map(at)));
  const rest = texts.filter((piece) => !taken.has(piece));
  const stray = rest.find((piece) => at(piece) >= questionsTop - 2);
  if (stray) return fail(`unplaced text: ${stray.text.trim()}`);
  const prompt = textOf(rest);
  if (plainText(prompt).trim().length < 3) return fail("no question text");

  const firstOf = (group: (typeof withQuestions)[number]) => at(group.group.labels[0] ?? group.question[0] ?? texts[0]!);
  const ordered = [...withQuestions].sort((a, b) => a.group.column - b.group.column || firstOf(a) - firstOf(b));
  const result = ordered.map((group) => ({ question: textOf(group.question), options: group.options.map((option) => ({ label: option.label, text: textOf(option.pieces), ...(option.pieces.length ? {} : { onImage: true }) })) }));
  const printed = letters(texts.map((piece) => piece.text).join(" "));
  const ours = letters([prompt, ...result.flatMap((group) => [group.question, ...group.options.map((option) => `${option.label} ${option.text}`)])].map(plainText).join(" "));
  if (printed !== ours) return fail(`text differs from the print: ${difference(printed, ours)}`);

  // The answer sheet's arrows and boxes start under the last option of each column and run to
  // the boxes in the middle: from the bottom of each column's last option down, across the page
  // from the column's left. Words there have boxes of their own.
  columnLefts.forEach((left, column) => {
    const last = withQuestions.filter((group) => group.group.column === column).sort((a, b) => firstOf(b) - firstOf(a))[0];
    const pieces = last ? [...(last.group.labels.slice(-1) ?? []), ...(last.options.at(-1)?.pieces ?? [])] : [];
    const page = pieces[0]?.page;
    const region = task.regions.find((candidate) => candidate.page === page);
    if (!region || page === undefined) return;
    boxes.push({ page, left: column === 0 ? 0 : left - LEAD, top: Math.max(...pieces.map(bottomOf)), right: 10_000, bottom: region.bottom });
  });
  return { ok: true, task: { prompt, images, groups: result }, boxes };
};
