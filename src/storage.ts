import { useState, useRef, useEffect } from "react";
function read<T>(key: string, fallback: T, valid: (x: unknown) => x is T) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { raw, value: fallback };
    const value: unknown = JSON.parse(raw);
    if (valid(value)) return { raw, value };
  } catch {
    /* Block writes when the original cannot be read. */
  }
  return { raw: undefined, value: fallback };
}
export function useStored<T>(
  key: string,
  fallback: T,
  valid: (x: unknown) => x is T,
) {
  const [initial] = useState(() => read(key, fallback, valid));
  const last = useRef(initial.raw);
  const [value, setValue] = useState(initial.value);
  const [error, setError] = useState(initial.raw === undefined);
  const pending = useRef<null | (() => void)>(null);
  useEffect(() => {
    // Navigation may cancel a queued lock request before its callback runs.
    const flush = () => pending.current?.();
    const changed = (event: StorageEvent) => {
      if (
        (event.key === key || event.key === null) &&
        event.newValue !== last.current
      )
        setError(true);
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("storage", changed);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("storage", changed);
    };
  }, [key]);
  function save(next: T) {
    setValue(next);
    function write() {
      if (pending.current !== write) return;
      pending.current = null;
      try {
        if (
          last.current === undefined ||
          localStorage.getItem(key) !== last.current
        )
          throw Error();
        const raw = JSON.stringify(next);
        localStorage.setItem(key, raw);
        last.current = raw;
        setError(false);
      } catch {
        setError(true);
      }
    }
    pending.current = write;
    // Serialize the snapshot check and the write across same-origin tabs.
    if (navigator.locks) {
      void navigator.locks
        .request(key, async () => {
          write();
          // Allow other renderer processes to receive the storage event before handoff.
          await new Promise((resolve) => setTimeout(resolve, 0));
        })
        .catch(() => setError(true));
    } else write();
  }
  return { value, save, error };
}
