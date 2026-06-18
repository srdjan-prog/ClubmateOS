// useLocalStorage is the one-line escape hatch for persisting React
// state across page refreshes in the SPA archetype. The contract is
// intentionally identical to `useState` so an agent can swap
//
//   const [todos, setTodos] = useState<Todo[]>([]);
//
// with
//
//   const [todos, setTodos] = useLocalStorage<Todo[]>("todos", []);
//
// and get persistence + the workspace Storage tab visibility for free.
//
// Values are JSON-encoded so anything `JSON.stringify`-able works.
// Corrupted entries fall back to `initial` silently; the calling
// component never has to think about parse errors.

import { useCallback, useEffect, useRef, useState } from "react";

export function useLocalStorage<T>(
  key: string,
  initial: T,
): [T, (value: T | ((prev: T) => T)) => void] {
  const initialRef = useRef(initial);
  const [value, setValue] = useState<T>(() => readKey(key, initialRef.current));

  // Sync cross-tab writes (and writes from DevTools / the workspace
  // Storage tab). `storage` events only fire in other windows, but
  // that is exactly the case we care about — same-window mutations
  // already went through `setValue` and React state is authoritative.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== key) return;
      setValue(readKey(key, initialRef.current));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // Quota exceeded or storage disabled — keep React state in
          // sync anyway so the UI doesn't freeze.
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, update];
}

function readKey<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default useLocalStorage;
