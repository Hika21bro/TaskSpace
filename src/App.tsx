import { useEffect, useState, useRef } from "react";
import { Menu, Plus, CalendarDays, ClipboardCheck } from "lucide-react";
import { useStored } from "./storage";
import { useSettings } from "./settings";
import { messages } from "./i18n";
import {
  create,
  update,
  validTasks,
  filters,
  matches,
  progress,
  dateKey,
  type Filter,
  type Task,
} from "./tasks";
import { Sidebar } from "./Sidebar";
import { Editor } from "./Editor";
import { List } from "./List";
export default function App() {
  const { value, save, error } = useStored<Task[]>(
    "taskspace.tasks.v1",
    [],
    validTasks,
  );
  const tasks = [...value].sort((a, b) => a.order - b.order);
  const settings = useSettings();
  const locale = settings.value.language;
  const l = messages[locale];
  const [filter, select] = useState<Filter>("all");
  const [editing, edit] = useState<Task | null | undefined>();
  const menu = useRef<HTMLDialogElement>(null);
  const [today, setToday] = useState(() => dateKey());
  useEffect(() => {
    const refresh = () => setToday(dateKey());
    const timer = setInterval(refresh, 10000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const visible = tasks.filter((t) => matches(t, filter, today));
  const { done, percent } = progress(tasks);
  const sidebar = (
    <Sidebar
      l={l}
      prefs={settings.value}
      save={settings.save}
      filter={filter}
      select={select}
      counts={filters.map(
        (f) => tasks.filter((t) => matches(t, f, today)).length,
      )}
      close={() => menu.current?.close()}
    />
  );
  return (
    <div className="shell">
      <aside>{sidebar}</aside>
      <dialog className="drawer" ref={menu}>
        <div>{sidebar}</div>
      </dialog>
      <main>
        <header className="flex items-center gap-3">
          <button
            className="mobile"
            aria-label={l.menu}
            onClick={() => menu.current?.showModal()}
          >
            <Menu />
          </button>
          <div>
            <div className="date flex items-center gap-2">
              <CalendarDays />
              {new Date(today + "T12:00").toLocaleDateString(locale, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </div>
            <h1>{l[filter]}</h1>
          </div>
          <button className="primary ml-auto" onClick={() => edit(null)}>
            <Plus />
            {l.newTask}
          </button>
        </header>
        {(error || settings.error) && <p role="alert">{l.error}</p>}
        <section className="hero">
          <h2>{l.progress}</h2>
          <strong>{percent}%</strong>
          <progress aria-label={l.progress} max="100" value={percent} />
          <p>
            {l.completed} {done} {l.of} {tasks.length}
          </p>
        </section>
        {visible.length ? (
          <List
            reorder={filter === "all" ? save : undefined}
            tasks={visible}
            l={l}
            locale={locale}
            today={today}
            edit={edit}
            toggle={(t) =>
              save(update(tasks, t.id, { completed: !t.completed }))
            }
            remove={(t) => save(tasks.filter((a) => a.id !== t.id))}
          />
        ) : (
          <section className="empty">
            <ClipboardCheck />
            <h2>{filter === "all" ? l.empty : l.none}</h2>
            {filter === "all" && <p>{l.start}</p>}
          </section>
        )}
      </main>
      {editing !== undefined && (
        <Editor
          task={editing}
          l={l}
          close={() => edit(undefined)}
          submit={(title, dueDate) => {
            if (editing) save(update(tasks, editing.id, { title, dueDate }));
            else {
              save([
                ...tasks,
                create(title, (tasks.at(-1)?.order ?? -1) + 1, dueDate),
              ]);
              select("all");
            }
            edit(undefined);
          }}
        />
      )}
    </div>
  );
}
