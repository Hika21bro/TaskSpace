import { useEffect } from "react";
import { useStored } from "./storage";
export type AppSettings = { language: "ru" | "en"; theme: "light" | "dark" };
function valid(x: unknown): x is AppSettings {
  return (
    !!x &&
    typeof x === "object" &&
    "language" in x &&
    (x.language === "ru" || x.language === "en") &&
    "theme" in x &&
    (x.theme === "light" || x.theme === "dark")
  );
}
export function useSettings() {
  const state = useStored<AppSettings>(
    "taskspace.settings.v1",
    { language: "ru", theme: "light" },
    valid,
  );
  useEffect(() => {
    document.documentElement.lang = state.value.language;
    document.documentElement.dataset.theme = state.value.theme;
  }, [state.value]);
  return state;
}
