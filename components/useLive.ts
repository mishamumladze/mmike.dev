"use client";

import { useEffect, useState } from "react";

const maxAge = 10 * 60_000;
const running = new Map<string, Promise<unknown>>();

/**
 * Starts with the data saved at build time, then replaces it with fresh data.
 * Answers are kept for ten minutes, because GitHub allows 60 anonymous requests an hour.
 */
export function useLive<T>(key: string, initial: T, load: () => Promise<T>): T {
  const [value, setValue] = useState(initial);

  useEffect(() => {
    let wanted = true;
    const cached = read<T>(key);
    if (cached !== undefined) {
      setValue(cached);
      return;
    }
    let request = running.get(key) as Promise<T> | undefined;
    if (!request) {
      request = load().finally(() => running.delete(key));
      running.set(key, request);
    }
    request.then(
      (fresh) => {
        write(key, fresh);
        if (wanted) setValue(fresh);
      },
      () => {}, // Offline or over the limit: the saved data stays.
    );
    return () => {
      wanted = false;
    };
    // `load` only depends on the key.
  }, [key]);

  return value;
}

function read<T>(key: string): T | undefined {
  try {
    const { at, value } = JSON.parse(localStorage.getItem(`github:${key}`)!);
    return Date.now() - at < maxAge ? value : undefined;
  } catch {
    return undefined;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(`github:${key}`, JSON.stringify({ at: Date.now(), value }));
  } catch {}
}
