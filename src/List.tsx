import { Pencil, Trash2, CalendarDays } from "lucide-react";
import { matches, type Task } from "./tasks";
import type { Text } from "./i18n";
export interface Props {
  tasks: Task[];
  today: string;
  l: Text;
  locale: string;
  edit: (t: Task) => void;
  remove: (t: Task) => void;
  toggle: (t: Task) => void;
}
function Row({
  t,
  l,
  locale,
  today,
  edit,
  remove,
  toggle,
}: Props & { t: Task }) {
  return (
    <li>
      <input
        type="checkbox"
        aria-label={t.title}
        checked={t.completed}
        onChange={() => toggle(t)}
      />
      <div className="flex-1 min-w-0">
        <span className={t.completed ? "line-through opacity-60" : ""}>
          {t.title}
        </span>
        {t.dueDate && (
          <time className={matches(t, "late", today) ? "late" : ""}>
            <CalendarDays />
            {t.dueDate === today
              ? l.today
              : new Date(t.dueDate + "T12:00").toLocaleDateString(locale, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
          </time>
        )}
      </div>
      <button aria-label={l.edit} onClick={() => edit(t)}>
        <Pencil />
      </button>
      <button aria-label={l.remove} onClick={() => remove(t)}>
        <Trash2 />
      </button>
    </li>
  );
}
export function List(p: Props) {
  return (
    <ul>
      {p.tasks.map((t) => (
        <Row key={t.id} {...p} t={t} />
      ))}
    </ul>
  );
}
