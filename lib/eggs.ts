export type Egg = "terminal" | "rain" | "monday" | "light";

const name = "mmike:egg";

export function hatch(egg: Egg) {
  window.dispatchEvent(new CustomEvent<Egg>(name, { detail: egg }));
}

export function onHatch(listener: (egg: Egg) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<Egg>).detail);
  window.addEventListener(name, handle);
  return () => window.removeEventListener(name, handle);
}
