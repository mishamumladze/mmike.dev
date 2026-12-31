import type { Messages } from "./i18n";

export type Scene = keyof Messages["terminal"]["nightshift"]["scenes"];
export const firstScene: Scene = "ring";

/** Where each choice leads. A scene without choices is an ending. */
export const story: Record<Scene, Scene[]> = {
  ring: ["nothing", "plug", "sleep"],
  sleep: [],
  nothing: ["folder", "lift"],
  plug: ["lift", "hangUp"],
  hangUp: [],
  folder: ["lift", "typewriter"],
  typewriter: [],
  lift: ["flat", "neighbor"],
  neighbor: ["flat"],
  flat: ["cable", "stick", "cat"],
  stick: ["cable"],
  cat: ["cable"],
  cable: ["fixed"],
  fixed: ["printer", "home"],
  printer: [],
  home: [],
};

/** Endings where the computer works again. */
export const repaired: Scene[] = ["printer", "home"];
