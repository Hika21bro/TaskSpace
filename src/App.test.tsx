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
