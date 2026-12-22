import { useRef, useEffect, useState } from "react";
import { validDate, type Task } from "./tasks";
import type { Text } from "./i18n";
export function Editor({
  task,
  l,
  close,
  submit,
}: {
  task: Task | null;
  l: Text;
  close: () => void;
  submit: (title: string, date: string | null) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(task?.title ?? "");
  const [error, setError] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector("input")?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="editor" onCancel={close}>
      <form
        onChange={() => setError(false)}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem(
            "due",
          ) as HTMLInputElement;
          if (
            !title.trim() ||
            !input.validity.valid ||
            (input.value && !validDate(input.value))
          ) {
            setError(true);
            return;
          }
          submit(title.trim(), input.value || null);
        }}
      >
        <h2 id="editor">{task ? l.edit : l.newTask}</h2>
        <label>
          {l.title}
          <input
            placeholder={l.hint}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          {l.date}
          <input
            name="due"
            type="date"
            min="0001-01-01"
            max="9999-12-31"
            defaultValue={task?.dueDate ?? ""}
          />
        </label>
        {error && <p role="alert">{l.invalid}</p>}
        <footer className="flex justify-end gap-4">
          <button type="button" onClick={close}>
            {l.cancel}
          </button>
          <button className="primary" disabled={!title.trim()}>
            {task ? l.save : l.add}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
