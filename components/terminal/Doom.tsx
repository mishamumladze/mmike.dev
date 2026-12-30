"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { loadDoom } from "@/lib/doom";
import type { Messages } from "@/lib/i18n";

type Exports = {
  memory: WebAssembly.Memory;
  initGame(): void;
  tickGame(): void;
  reportKeyDown(key: number): void;
  reportKeyUp(key: number): void;
} & Record<`KEY_${string}`, WebAssembly.Global>;

/** DOOM's own key names for each physical key. Letters are also sent as they are, so cheat codes work. */
const keys: Record<string, string> = {
  ArrowUp: "UPARROW",
  ArrowDown: "DOWNARROW",
  ArrowLeft: "LEFTARROW",
  ArrowRight: "RIGHTARROW",
  KeyW: "UPARROW",
  KeyS: "DOWNARROW",
  KeyA: "STRAFE_L",
  KeyD: "STRAFE_R",
  Comma: "STRAFE_L",
  Period: "STRAFE_R",
  KeyF: "FIRE",
  ControlLeft: "FIRE",
  ControlRight: "FIRE",
  KeyE: "USE",
  Space: "USE",
  ShiftLeft: "SHIFT",
  ShiftRight: "SHIFT",
  AltLeft: "ALT",
  AltRight: "ALT",
  Tab: "TAB",
  Escape: "ESCAPE",
  Enter: "ENTER",
  Backspace: "BACKSPACE",
};
/** DOOM runs at 35 steps a second. A hair more than 1000 / 35, so rounding never loses one. */
const step = 28.6;

export function Doom({ text, onQuit }: { text: Messages["terminal"]["doom"]; onQuit: (crashed?: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const press = useRef<(key: string, down: boolean) => void>(() => {});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const screen = canvas.current!;
    const ctx = screen.getContext("2d", { alpha: false })!;
    let game: Exports | undefined;
    let picture: ImageData;
    let animation = 0;
    let stopped = false;
    // The game's own clock moves in whole steps, so it reads the keys on every tick and stands still
    // while the tab is hidden. Only when a tick takes long does real time count, because DOOM waits
    // for the clock in a loop while the screen melts.
    let clock = 0;
    let tickStart = 0;
    const waited = () => Math.max(0, performance.now() - tickStart - 20);

    const imports = {
      loading: {
        onGameInit(width: number, height: number) {
          screen.width = width;
          screen.height = height;
          picture = ctx.createImageData(width, height);
        },
        wadSizes() {},
        readWads() {},
      },
      ui: {
        drawFrame(address: number) {
          const from = new Uint32Array(game!.memory.buffer, address, picture.width * picture.height);
          const to = new Uint32Array(picture.data.buffer);
          // The game writes BGRA, a canvas wants RGBA.
          for (let i = 0; i < from.length; i++) {
            const c = from[i];
            to[i] = 0xff000000 | ((c & 0xff) << 16) | (c & 0xff00) | ((c >> 16) & 0xff);
          }
          ctx.putImageData(picture, 0, 0);
        },
      },
      runtimeControl: { timeInMilliseconds: () => BigInt(Math.trunc(clock + waited())) },
      console: { onInfoMessage() {}, onErrorMessage() {} },
      gameSaving: {
        sizeOfSaveGame: (slot: number) => readSave(slot).length,
        readSaveGame(slot: number, address: number) {
          const save = readSave(slot);
          new Uint8Array(game!.memory.buffer, address, save.length).set(save);
          return save.length;
        },
        writeSaveGame(slot: number, address: number, length: number) {
          return writeSave(slot, new Uint8Array(game!.memory.buffer, address, length)) ? length : 0;
        },
      },
    };

    // The game looks at the keys once per frame, so a quick tap would be missed.
    // Changes wait here and are passed on one frame at a time.
    const changes: { codes: number[]; down: boolean }[] = [];
    const send = (names: string[], down: boolean) => {
      if (!game || !names.length) return;
      const codes = names.map((name) => (name.length === 1 ? name.charCodeAt(0) : game![`KEY_${name}`].value));
      changes.push({ codes, down });
    };
    function passOn() {
      const change = changes.shift();
      for (const code of change?.codes ?? []) {
        if (change!.down) game!.reportKeyDown(code);
        else game!.reportKeyUp(code);
      }
    }
    press.current = (key, down) => send([key], down);

    const held = new Set<string>();
    // Every cheat starts with "id". For a moment after an I, letters are only letters.
    let cheatUntil = 0;
    function onKey(event: KeyboardEvent) {
      if (!game || event.metaKey || /^F\d+$/.test(event.key)) return;
      // Buttons keep working from the keyboard.
      if (event.target instanceof HTMLButtonElement && ["Enter", "Space", "Tab"].includes(event.code)) return;
      const down = event.type === "keydown";
      if (event.code === "KeyI" && down) cheatUntil = performance.now() + 2500;
      const cheating = down && event.code.startsWith("Key") && performance.now() < cheatUntil;
      const names = keys[event.code] && !cheating ? [keys[event.code]] : [];
      if (event.key.length === 1 && event.key !== " " && event.key.charCodeAt(0) < 128) names.push(event.key.toLowerCase());
      if (!event.repeat) send(names, down);
      if (down) held.add(event.code);
      else held.delete(event.code);
      event.preventDefault();
      event.stopPropagation();
    }
    function letGo() {
      for (const code of held) if (keys[code]) press.current(keys[code], false);
      held.clear();
    }

    let last = 0;
    let due = 0;
    function loop() {
      if (stopped) return;
      animation = requestAnimationFrame(loop);
      const now = performance.now();
      due += Math.min(now - last, 250);
      last = now;
      const steps = Math.floor(due / step);
      if (!steps) return;
      due -= steps * step;
      clock += steps * step;
      tickStart = now;
      try {
        passOn();
        game!.tickGame();
        clock += waited();
      } catch {
        stopped = true;
        onQuit(true);
      }
    }

    (async () => {
      try {
        const { instance } = await WebAssembly.instantiate(await loadDoom(), imports);
        if (stopped) return;
        game = instance.exports as unknown as Exports;
        tickStart = performance.now();
        game.initGame();
        clock += waited();
        setReady(true);
        screen.focus();
        last = performance.now();
        animation = requestAnimationFrame(loop);
      } catch {
        if (!stopped) onQuit(true);
      }
    })();

    // Capture comes first, so Esc opens the game's menu and doesn't close the window.
    addEventListener("keydown", onKey, true);
    addEventListener("keyup", onKey, true);
    addEventListener("blur", letGo);
    return () => {
      stopped = true;
      cancelAnimationFrame(animation);
      removeEventListener("keydown", onKey, true);
      removeEventListener("keyup", onKey, true);
      removeEventListener("blur", letGo);
    };
  }, [onQuit]);

  const hold = (key: string) => ({
    onPointerDown: (event: React.PointerEvent) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      press.current(key, true);
    },
    onPointerUp: () => press.current(key, false),
    onPointerCancel: () => press.current(key, false),
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  });
  const pad = "grid h-13 min-w-13 touch-none place-items-center rounded-md border border-line bg-raised px-3 select-none active:bg-line";

  return (
    <div className="flex h-full flex-col">
      <div className="relative grid min-h-0 flex-1 place-items-center bg-black [container-type:size]">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="img"
          aria-label={text.screen}
          width={640}
          height={400}
          {...hold("FIRE")}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse") return;
            event.currentTarget.focus();
            press.current("FIRE", true);
          }}
          className="aspect-[4/3] w-[min(100cqw,133.33cqh)] touch-none outline-none [image-rendering:pixelated]"
        />
        {!ready && <p className="absolute">{text.loading}</p>}
      </div>
      <div className="hidden items-end justify-between gap-3 p-3 [@media(pointer:coarse)]:flex">
        <div className="grid grid-cols-3 gap-1.5">
          <span />
          <button type="button" aria-label={text.forward} className={pad} {...hold("UPARROW")}>
            <ArrowUp size={20} />
          </button>
          <span />
          <button type="button" aria-label={text.left} className={pad} {...hold("LEFTARROW")}>
            <ArrowLeft size={20} />
          </button>
          <button type="button" aria-label={text.backward} className={pad} {...hold("DOWNARROW")}>
            <ArrowDown size={20} />
          </button>
          <button type="button" aria-label={text.right} className={pad} {...hold("RIGHTARROW")}>
            <ArrowRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-sm">
          <button type="button" className={pad} {...hold("ESCAPE")}>
            {text.menu}
          </button>
          <button type="button" className={pad} {...hold("ENTER")}>
            {text.enter}
          </button>
          <button type="button" className={pad} {...hold("USE")}>
            {text.use}
          </button>
          <button type="button" className={`${pad} border-accent text-accent`} {...hold("FIRE")}>
            {text.fire}
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-2 text-sm text-muted">
        <p className="flex-1 basis-80 [@media(pointer:coarse)]:hidden">{text.keys}</p>
        <button type="button" onClick={() => onQuit()} className="min-h-9 rounded-md border border-line px-3 text-text hover:border-accent">
          {text.quit}
        </button>
      </div>
    </div>
  );
}

const slotKey = (slot: number) => `doom-save-${slot}`;

function readSave(slot: number): Uint8Array {
  try {
    return Uint8Array.from(atob(localStorage.getItem(slotKey(slot)) ?? ""), (c) => c.charCodeAt(0));
  } catch {
    return new Uint8Array();
  }
}

function writeSave(slot: number, data: Uint8Array): boolean {
  let text = "";
  for (const byte of data) text += String.fromCharCode(byte);
  try {
    localStorage.setItem(slotKey(slot), btoa(text));
    return true;
  } catch {
    return false; // The browser's storage is full or blocked.
  }
}
