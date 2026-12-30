"use client";

import { useEffect, useRef } from "react";

const letters = "აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ";
const size = 22;
const length = 7000;

/** The falling Georgian letters from my GitHub banner. Any key or click ends it. */
export function Rain({ onEnd }: { onEnd: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * ratio;
    canvas.height = innerHeight * ratio;
    ctx.scale(ratio, ratio);
    ctx.font = `500 ${size - 4}px FiraGO, sans-serif`;
    ctx.textAlign = "center";

    const color = getComputedStyle(document.documentElement).getPropertyValue("--accent");
    const rows = Math.ceil(innerHeight / size) + 1;
    const letter = () => letters[Math.floor(Math.random() * letters.length)];
    const columns = Array.from({ length: Math.ceil(innerWidth / size) }, () => ({
      cells: Array.from({ length: rows }, letter),
      speed: 9 + Math.random() * 14,
      tail: 8 + Math.random() * 14,
      delay: Math.random() * 1600,
    }));

    function draw(elapsed: number) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const fade = Math.min(1, (length - elapsed) / 900);
      columns.forEach((column, x) => {
        const head = (((elapsed - column.delay) / 1000) * column.speed) % (rows + column.tail);
        if (elapsed < column.delay) return;
        if (Math.random() < 0.05) column.cells[Math.floor(Math.random() * rows)] = letter();
        for (let y = 0; y < rows; y++) {
          const behind = Math.floor(head) - y;
          if (behind < 0 || behind > column.tail) continue;
          ctx.globalAlpha = fade * (1 - behind / column.tail);
          ctx.fillStyle = behind === 0 ? "#fff" : color;
          ctx.fillText(column.cells[y], x * size + size / 2, (y + 1) * size);
        }
      });
    }

    let frame = 0;
    let start = 0;
    const loop = (now: number) => {
      const elapsed = Math.max(0, now - start);
      if (elapsed >= length) return onEnd();
      draw(elapsed);
      frame = requestAnimationFrame(loop);
    };
    let ended = false;
    let timer: ReturnType<typeof setTimeout>;
    // The Georgian font file is only loaded when it's first needed.
    document.fonts.load(ctx.font, letters).finally(() => {
      if (ended) return;
      start = performance.now();
      if (still) draw(3000);
      else frame = requestAnimationFrame(loop);
      timer = setTimeout(onEnd, still ? 2500 : length + 500);
    });

    // Wait a moment so the key that started the rain doesn't end it.
    const arm = setTimeout(() => {
      addEventListener("keydown", onEnd);
      addEventListener("pointerdown", onEnd);
    }, 400);
    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(arm);
      removeEventListener("keydown", onEnd);
      removeEventListener("pointerdown", onEnd);
    };
  }, [onEnd]);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 z-50 h-full w-full bg-black/80" />;
}
