// What a visitor entered, per task. `grades: null` is the page's own example: the first grade typed
// replaces it. Stored in the browser only, read back through the schema and the task's own scale.
import { z } from "zod";
import { average, canMark, finalGrade, suggestedGoal, type CalcTask, type Grade, type HalfTo, type NextTest, type Settings } from "./average";

const gradeSchema = z.object({ value: z.number(), mark: z.enum(["+", "-"]).optional(), weight: z.number().positive() });

const taskStateSchema = z.object({
  grades: z.array(z.array(gradeSchema)).nullable(),
  shares: z.array(z.number().min(0)),
  tendency: z.number().int().min(0),
  halfTo: z.enum(["worse", "better"]),
  goal: z.number().nullable(),
  nextGroup: z.number().int().min(0),
  nextWeight: z.number().positive(),
});

export const calculatorSchema = z.object({ task: z.string(), tasks: z.record(z.string(), taskStateSchema) });

export type TaskState = z.infer<typeof taskStateSchema>;
export type CalculatorState = z.infer<typeof calculatorSchema>;

export const initialTask = (task: CalcTask): TaskState => ({
  grades: null,
  shares: [...task.shares[0]],
  tendency: 0,
  halfTo: task.rounds ?? "worse",
  goal: null,
  nextGroup: 0,
  nextWeight: 1,
});

const fits = (task: CalcTask, state: TaskState): boolean => {
  const { scale } = task;
  const gradeFits = (grade: Grade) =>
    grade.value >= scale.min && grade.value <= scale.max && (!grade.mark || canMark(scale, grade.value, grade.mark)) && task.weights.includes(grade.weight);
  return (
    state.shares.length === task.groups.length &&
    state.shares.some((share) => share > 0) &&
    state.tendency < Math.max(1, scale.tendencies.length) &&
    state.nextGroup < task.groups.length &&
    task.weights.includes(state.nextWeight) &&
    (state.goal === null || task.goals.includes(state.goal)) &&
    (state.grades === null || (state.grades.length === task.groups.length && state.grades.flat().every(gradeFits)))
  );
};

export const restored = (tasks: readonly CalcTask[], saved: CalculatorState | null): CalculatorState => ({
  task: tasks.some((task) => task.id === saved?.task) && saved ? saved.task : tasks[0].id,
  tasks: Object.fromEntries(
    tasks.map((task) => {
      const state = saved?.tasks[task.id];
      return [task.id, state && fits(task, state) ? state : initialTask(task)];
    }),
  ),
});

export const gradesOf = (task: CalcTask, state: TaskState): readonly (readonly Grade[])[] => state.grades ?? task.sample;

export const withAdded = (task: CalcTask, state: TaskState, group: number, grade: Grade): TaskState => ({
  ...state,
  grades: (state.grades ?? task.groups.map((): Grade[] => [])).map((grades, index) => (index === group ? [...grades, grade] : grades)),
});

export const withChanged = (task: CalcTask, state: TaskState, group: number, at: number, grade: Grade | null): TaskState => ({
  ...state,
  grades: gradesOf(task, state).map((grades, index) =>
    index === group ? grades.flatMap((old, position) => (position === at ? (grade ? [grade] : []) : [old])) : [...grades],
  ),
});

export type Reading = { average: number; final: number; settings: Settings; next: NextTest; count: number };

export const readingOf = (task: CalcTask, state: TaskState): Reading | null => {
  const settings = { shares: state.shares, tendency: state.tendency, halfTo: state.halfTo as HalfTo };
  const grades = gradesOf(task, state);
  const value = average(task, grades, settings);
  if (value === null) return null;
  const final = finalGrade(task, value, settings.halfTo);
  const goal = state.goal ?? suggestedGoal(task, final);
  return { average: value, final, settings, next: { group: state.nextGroup, weight: state.nextWeight, goal }, count: grades.flat().length };
};
