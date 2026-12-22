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
    id: crypto.randomUUID(),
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
