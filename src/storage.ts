import { useState, useRef } from "react";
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
  function save(next: T) {
    setValue(next);
    function write() {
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
    // Serialize the snapshot check and the write across same-origin tabs.
    if (navigator.locks) {
      void navigator.locks.request(key, write).catch(() => setError(true));
    } else write();
  }
  return { value, save, error };
}
