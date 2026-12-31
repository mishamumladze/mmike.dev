import type { Messages } from "./i18n";

export type EggId = keyof Messages["eggs"]["list"];
export type Signal = "terminal" | "rain" | "monday" | "endMonday" | "light" | "god" | "crash" | "dog" | "customize";

const key = "eggs";
const signal = "mmike:signal";
const discovery = "mmike:found";

/** Starts something on the page: rain, Monday mode and so on. */
export function send(name: Signal) {
  window.dispatchEvent(new CustomEvent(signal, { detail: name }));
}

export const onSignal = (listener: (name: Signal) => void) => listen(signal, listener);

export function foundEggs(): EggId[] {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

/** Remembers an easter egg. Only the first time counts. */
export function found(id: EggId) {
  const eggs = foundEggs();
  if (eggs.includes(id)) return;
  eggs.push(id);
  try {
    localStorage.setItem(key, JSON.stringify(eggs));
  } catch {}
  window.dispatchEvent(new CustomEvent(discovery, { detail: { id, count: eggs.length } }));
}

export const onFound = (listener: (egg: { id: EggId; count: number }) => void) => listen(discovery, listener);

function listen<T>(name: string, listener: (detail: T) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<T>).detail);
  window.addEventListener(name, handle);
  return () => window.removeEventListener(name, handle);
}
