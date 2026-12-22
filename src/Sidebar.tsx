import {
  Layers,
  CalendarDays,
  CircleDashed,
  CircleCheck,
  Clock3,
  Sun,
  Moon,
  Languages,
  Check,
  X,
} from "lucide-react";
import { filters, type Filter } from "./tasks";
import type { AppSettings } from "./settings";
import type { Text } from "./i18n";
const icons = {
  all: Layers,
  today: CalendarDays,
  active: CircleDashed,
  done: CircleCheck,
  late: Clock3,
};
export function Sidebar({
  l,
  prefs,
  save,
  filter,
  select,
  counts,
  close,
}: {
  l: Text;
  prefs: AppSettings;
  save: (v: AppSettings) => void;
  filter: Filter;
  select: (v: Filter) => void;
  counts: number[];
  close: () => void;
}) {
  return (
    <>
      <div className="brand flex items-center">
        <span>
          <Check strokeWidth={3} />
        </span>
        TaskSpace
        <button
          className="mobile ml-auto"
          aria-label={l.cancel}
          onClick={close}
        >
          <X />
        </button>
      </div>
      <h3>{l.section}</h3>
      <nav>
        {filters.map((f, i) => {
          const Icon = icons[f];
          return (
            <button
              key={f}
              aria-current={f === filter ? "page" : undefined}
              onClick={() => {
                select(f);
                close();
              }}
            >
              <Icon />
              {l[f]}
              <small>{counts[i]}</small>
            </button>
          );
        })}
      </nav>
      <div className="settings mt-auto">
        <div>
          <Languages />
          {l.language}
          <div>
            {(["ru", "en"] as const).map((language) => (
              <button
                key={language}
                aria-pressed={language === prefs.language}
                onClick={() => save({ ...prefs, language })}
              >
                {language.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Sun />
          {l.theme}
          <div>
            {(["light", "dark"] as const).map((theme) => (
              <button
                key={theme}
                aria-label={l[theme]}
                aria-pressed={theme === prefs.theme}
                onClick={() => save({ ...prefs, theme })}
              >
                {theme === "light" ? <Sun /> : <Moon />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
