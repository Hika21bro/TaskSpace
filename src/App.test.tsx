import { afterEach, test, expect, vi } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});
const u = userEvent.setup();
const button = (name: string) => screen.getByRole("button", { name });
async function add(title: string) {
  await u.click(button("Новая задача"));
  await u.type(screen.getByRole("textbox"), title);
  await u.click(button("Добавить"));
}
const reload = () => {
  cleanup();
  render(<App />);
};
const box = () => screen.getByRole<HTMLInputElement>("checkbox");
test("rejects whitespace", async () => {
  reload();
  await add("   ");
  expect(screen.queryByRole("checkbox")).toBeNull();
});
test("persists creation, completion, reopening and deletion", async () => {
  reload();
  await add("Plan");
  reload();
  expect(screen.getByText("Plan")).toBeTruthy();
  await u.click(box());
  reload();
  expect(box().checked).toBe(true);
  await u.click(box());
  reload();
  expect(box().checked).toBe(false);
  await u.click(button("Удалить"));
  reload();
  expect(screen.queryByText("Plan")).toBeNull();
});
test.each(["{", "[{}]"])("protects invalid data %s", async (raw) => {
  localStorage.setItem("taskspace.tasks.v1", raw);
  reload();
  await add("New");
  expect(screen.getByRole("alert")).toBeTruthy();
  expect(localStorage.getItem("taskspace.tasks.v1")).toBe(raw);
});
test("warns on quota failure", async () => {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw Error();
  });
  reload();
  await add("New");
  expect(screen.getByRole("alert")).toBeTruthy();
});
import { progress, matches, create, dateKey } from "./tasks";
import { fireEvent } from "@testing-library/react";
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
test("edit and change due date", async () => {
  reload();
  await add("Old");
  await u.click(button("Изменить"));
  await u.clear(screen.getByRole("textbox"));
  await u.type(screen.getByRole("textbox"), "New");
  fireEvent.change(screen.getByLabelText("Срок выполнения"), {
    target: { value: "2020-01-01" },
  });
  await u.click(button("Сохранить"));
  reload();
  expect(screen.getByText("New")).toBeTruthy();
  await u.click(screen.getByText("Просроченные", { selector: "aside button" }));
  expect(box()).toBeTruthy();
});
test("local dates, filters and progress", () => {
  const d = dateKey(new Date(2026, 1, 1, 0, 1));
  expect(d).toBe("2026-02-01");
  const a = create("a", 0, d),
    b = { ...create("b", 1, "2020-01-01"), completed: true };
  expect(progress([]).percent).toBe(0);
  expect(progress([a, b]).percent).toBe(50);
  expect(
    matches(a, "today", d) && matches(a, "active", d) && matches(b, "done", d),
  ).toBe(true);
  expect(matches(a, "late", d) || matches(b, "late", d)).toBe(false);
  expect(matches(a, "late", "2026-02-02")).toBe(true);
});
test("restores preferences", async () => {
  reload();
  await u.click(button("Тёмная"));
  await u.click(button("EN"));
  reload();
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(button("New task")).toBeTruthy();
});
import { moveTask } from "./tasks";
test("loads reordered tasks and hides handles when filtered", async () => {
  const tasks = moveTask(
    [create("A", 0), create("B", 1)].map((t) => ({ ...t, id: t.title })),
    "B",
    "A",
  );
  expect(tasks.map((t) => t.order)).toEqual([0, 1]);
  localStorage.setItem("taskspace.tasks.v1", JSON.stringify(tasks.reverse()));
  reload();
  expect(screen.getAllByRole("checkbox")[0].getAttribute("aria-label")).toBe(
    "B",
  );
  await u.click(screen.getByText("Активные", { selector: "aside button" }));
  expect(screen.queryByRole("button", { name: "Переместить B" })).toBeNull();
});
test("blocked storage keeps the app usable and warns", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw Error();
  });
  reload();
  await add("Offline");
  expect(box()).toBeTruthy();
  expect(screen.getByRole("alert")).toBeTruthy();
});
test("does not replace changes from another tab", async () => {
  reload();
  const raw = JSON.stringify([create("Other", 0)]);
  localStorage.setItem("taskspace.tasks.v1", raw);
  await add("This tab");
  expect(localStorage.getItem("taskspace.tasks.v1")).toBe(raw);
  expect(screen.getByRole("alert")).toBeTruthy();
});
test("bad preferences do not block tasks", async () => {
  localStorage.setItem("taskspace.settings.v1", "null");
  reload();
  await add("Keep");
  reload();
  expect(box()).toBeTruthy();
  expect(localStorage.getItem("taskspace.settings.v1")).toBe("null");
});
import { appendTask, validTasks } from "./tasks";
test("appending after the largest safe order remains readable", () => {
  const original = create("A", Number.MAX_SAFE_INTEGER);
  const result = appendTask([original], "B", null);
  expect(validTasks(result)).toBe(true);
  expect(result.map((t) => t.order)).toEqual([0, 1]);
});
test("clears stale date errors after correction", async () => {
  reload();
  await u.click(button("Новая задача"));
  await u.type(screen.getByRole("textbox"), "A");
  const date = screen.getByLabelText("Срок выполнения");
  fireEvent.change(date, { target: { value: "10000-01-01" } });
  await u.click(button("Добавить"));
  expect(screen.getByRole("alert")).toBeTruthy();
  fireEvent.change(date, { target: { value: "2027-01-01" } });
  expect(screen.queryByRole("alert")).toBeNull();
});
test("checks the snapshot inside the exclusive lock", async () => {
  const request = vi.fn(async (key: string, write: () => void) => {
    localStorage.setItem(key, "[]");
    write();
  });
  Object.defineProperty(navigator, "locks", {
    value: { request },
    configurable: true,
  });
  try {
    reload();
    await add("Test");
    expect(request).toHaveBeenCalledOnce();
    expect(localStorage.getItem("taskspace.tasks.v1")).toBe("[]");
    expect(screen.getByRole("alert")).toBeTruthy();
  } finally {
    Reflect.deleteProperty(navigator, "locks");
  }
});
test("pagehide flushes the latest pending change before navigation", async () => {
  Object.defineProperty(navigator, "locks", {
    value: { request: () => new Promise(() => {}) },
    configurable: true,
  });
  try {
    reload();
    await add("Pending");
    await u.click(box());
    window.dispatchEvent(new Event("pagehide"));
    reload();
    expect(box().checked).toBe(true);
  } finally {
    Reflect.deleteProperty(navigator, "locks");
  }
});
