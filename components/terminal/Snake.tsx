"use client";

import { useEffect, useRef, useState } from "react";
import { found } from "@/lib/eggs";
import type { Messages } from "@/lib/i18n";
import { alphabet, columns, newGame, rows, step, type Point } from "@/lib/snake";
import { fill } from "@/lib/text";

const ways: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyW: { x: 0, y: -1 },
  KeyS: { x: 0, y: 1 },
  KeyA: { x: -1, y: 0 },
  KeyD: { x: 1, y: 0 },
};
const cell = 28;

type Props = { text: Messages["terminal"]["snake"]; onQuit: (letters: number, won: boolean) => void };

export function Snake({ text, onQuit }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState(() => newGame());
  // Quick turns are queued, so none of them gets lost between two steps.
  const turns = useRef<Point[]>([]);
  const finger = useRef<Point>(undefined);
  const { eaten, state } = game;

  useEffect(() => {
    canvas.current?.focus();
    // The Georgian font file is only loaded when it's first needed.
    document.fonts.load(`500 ${cell}px FiraGO`, alphabet[0]).catch(() => {});
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onQuit(eaten, state === "won");
      } else if (ways[event.code]) {
        event.preventDefault();
        turns.current = [...turns.current, ways[event.code]].slice(-3);
      }
    }
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [onQuit, eaten, state]);

  useEffect(() => {
    if (state !== "playing") return;
    const timer = setInterval(() => {
      const turn = turns.current.shift();
      setGame((old) => step(old, turn ?? old.way));
    }, 150 - eaten * 2);
    return () => clearInterval(timer);
  }, [state, eaten]);

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const style = getComputedStyle(canvas.current!);
    const accent = style.getPropertyValue("--accent");
    ctx.clearRect(0, 0, columns * cell, rows * cell);
    ctx.font = `500 ${cell - 8}px FiraGO, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const write = (letter: string, { x, y }: Point) => ctx.fillText(letter, x * cell + cell / 2, y * cell + cell / 2 + 1);
    game.body.forEach((part, i) => {
      ctx.fillStyle = accent;
      ctx.globalAlpha = i === 0 ? 1 : 0.8;
      ctx.beginPath();
      ctx.roundRect(part.x * cell + 1, part.y * cell + 1, cell - 2, cell - 2, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = style.getPropertyValue("--on-accent");
      // The letters it ate travel along its back, newest first.
      if (i > 0 && i <= eaten) write(alphabet[eaten - i], part);
    });
    if (state === "playing") {
      ctx.fillStyle = style.getPropertyValue("--text");
      write(alphabet[eaten], game.food);
    }
  }, [game, eaten, state]);

  useEffect(() => {
    if (state === "won") found("snake");
  }, [state]);

  function swipe(event: React.PointerEvent) {
    const start = finger.current;
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < 24) return;
    turns.current.push(Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) });
    finger.current = { x: event.clientX, y: event.clientY };
  }

  const numbers = { n: eaten, total: alphabet.length };
  const button = "min-h-9 rounded-md border border-line px-3 text-text hover:border-accent";
  return (
    <div className="flex h-full flex-col">
      <div className="grid min-h-0 flex-1 place-items-center p-3">
        <canvas
          ref={canvas}
          tabIndex={0}
          role="img"
          aria-label={text.screen}
          width={columns * cell}
          height={rows * cell}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            finger.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerMove={swipe}
          onPointerUp={() => (finger.current = undefined)}
          className="max-h-full max-w-full touch-none rounded-md border border-line outline-none"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-2 text-sm text-muted">
        <p className="flex-1 basis-72" aria-live="polite">
          {state === "playing" ? `${fill(text.score, numbers)}. ${text.keys}` : state === "won" ? text.won : fill(text.over, numbers)}
        </p>
        {state !== "playing" && (
          <button
            type="button"
            className={button}
            onClick={() => {
              turns.current = [];
              setGame(newGame());
              canvas.current?.focus();
            }}
          >
            {text.again}
          </button>
        )}
        <button type="button" onClick={() => onQuit(eaten, state === "won")} className={button}>
          {text.quit}
        </button>
      </div>
    </div>
  );
}
