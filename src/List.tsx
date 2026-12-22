import { GripVertical } from "lucide-react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensors,
  useSensor,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { moveTask } from "./tasks";
import { Pencil, Trash2, CalendarDays } from "lucide-react";
import { matches, type Task } from "./tasks";
import type { Text } from "./i18n";
export interface Props {
  reorder?: (tasks: Task[]) => void;
  tasks: Task[];
  today: string;
  l: Text;
  locale: string;
  edit: (t: Task) => void;
  remove: (t: Task) => void;
  toggle: (t: Task) => void;
}
function Row({
  reorder,
  t,
  l,
  locale,
  today,
  edit,
  remove,
  toggle,
}: Props & { t: Task }) {
  const drag = useSortable({ id: t.id, disabled: !reorder });
  return (
    <li
      ref={drag.setNodeRef}
      style={{
        transform: CSS.Transform.toString(drag.transform),
        transition: drag.transition,
        zIndex: drag.isDragging ? 2 : 0,
        position: "relative",
      }}
    >
      {reorder && (
        <button
          className="handle"
          ref={drag.setActivatorNodeRef}
          {...drag.attributes}
          {...drag.listeners}
          aria-roledescription={l.move}
          aria-label={l.move + " " + t.title}
        >
          <GripVertical />
        </button>
      )}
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
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const rows = (
    <ul>
      {p.tasks.map((t) => (
        <Row key={t.id} {...p} t={t} />
      ))}
    </ul>
  );
  if (!p.reorder) return rows;
  const position = (id: string | number) =>
    p.l.position +
    " " +
    (p.tasks.findIndex((t) => t.id === id) + 1) +
    " " +
    p.l.of +
    " " +
    p.tasks.length;
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        screenReaderInstructions: { draggable: p.l.help },
        announcements: {
          onDragStart: ({ active }) => position(active.id),
          onDragOver: ({ over }) => (over ? position(over.id) : undefined),
          onDragEnd: ({ over }) => (over ? position(over.id) : p.l.cancel),
          onDragCancel: () => p.l.cancel,
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over && active.id !== over.id)
          p.reorder?.(moveTask(p.tasks, String(active.id), String(over.id)));
      }}
    >
      <SortableContext items={p.tasks} strategy={verticalListSortingStrategy}>
        {rows}
      </SortableContext>
    </DndContext>
  );
}
