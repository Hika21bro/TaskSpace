import { useStored } from "./storage";
import { create, update, validTasks } from "./tasks";
export default function App() {
  const {
    value: tasks,
    save,
    error,
  } = useStored("taskspace.tasks.v1", [], validTasks);
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1>TaskSpace</h1>
      {error && <p role="alert">Изменения могут не сохраниться</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const title = String(
            new FormData(e.currentTarget).get("title"),
          ).trim();
          if (title) {
            save([...tasks, create(title, tasks.length)]);
            e.currentTarget.reset();
          }
        }}
      >
        <input name="title" aria-label="Название" className="border" />
        <button>Добавить</button>
      </form>
      {tasks.map((t) => (
        <div key={t.id}>
          <input
            type="checkbox"
            checked={t.completed}
            onChange={() =>
              save(update(tasks, t.id, { completed: !t.completed }))
            }
          />
          {t.title}
          <button onClick={() => save(tasks.filter((a) => a.id !== t.id))}>
            Удалить
          </button>
        </div>
      ))}
    </main>
  );
}
