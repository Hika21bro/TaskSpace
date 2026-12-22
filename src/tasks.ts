import { arrayMove } from "@dnd-kit/sortable";
export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  order: number;
}
export function validDate(s: unknown): s is string {
  return (
    typeof s === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  );
}
export function validTasks(x: unknown): x is Task[] {
  return (
    Array.isArray(x) &&
    x.every(
      (t) =>
        t &&
        typeof t.id === "string" &&
        t.id &&
        typeof t.title === "string" &&
        t.title.trim() &&
        typeof t.completed === "boolean" &&
        [t.createdAt, t.updatedAt].every(
          (s) => typeof s === "string" && Number.isFinite(Date.parse(s)),
        ) &&
        (t.dueDate === null || validDate(t.dueDate)) &&
        Number.isSafeInteger(t.order) &&
        t.order >= 0,
    ) &&
    new Set(x.map((t) => t.id)).size === x.length
  );
}
export function create(
  title: string,
  order: number,
  dueDate: string | null = null,
): Task {
  const now = new Date().toISOString();
  return {
    id:
      crypto.randomUUID?.() ??
      Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
    title: title.trim(),
    completed: false,
    createdAt: now,
    updatedAt: now,
    order,
    dueDate,
  };
}
export function update(
  tasks: Task[],
  id: string,
  patch: Partial<Pick<Task, "completed" | "title" | "dueDate">>,
) {
  return tasks.map((t) =>
    t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t,
  );
}
export function dateKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const filters = ["all", "today", "active", "done", "late"] as const;
export type Filter = (typeof filters)[number];
export function matches(t: Task, f: Filter, today: string) {
  switch (f) {
    case "all":
      return true;
    case "today":
      return t.dueDate === today;
    case "active":
      return !t.completed;
    case "done":
      return t.completed;
    case "late":
      return !t.completed && !!t.dueDate && t.dueDate < today;
  }
}
export function progress(tasks: Task[]) {
  const done = tasks.filter((t) => t.completed).length;
  return {
    done,
    percent: tasks.length ? Math.round((done * 100) / tasks.length) : 0,
  };
}
export function moveTask(tasks: Task[], from: string, to: string) {
  const index = (id: string) => tasks.findIndex((t) => t.id === id);
  if (index(from) < 0 || index(to) < 0) return tasks;
  return arrayMove(tasks, index(from), index(to)).map((t, order) =>
    order === t.order
      ? t
      : { ...t, order, updatedAt: new Date().toISOString() },
  );
}
export function appendTask(
  tasks: Task[],
  title: string,
  dueDate: string | null,
) {
  const next = (tasks.at(-1)?.order ?? -1) + 1;
  if (Number.isSafeInteger(next))
    return [...tasks, create(title, next, dueDate)];
  return [
    ...tasks.map((t, order) => ({ ...t, order })),
    create(title, tasks.length, dueDate),
  ];
}
