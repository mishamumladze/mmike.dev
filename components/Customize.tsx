"use client";

import { GripVertical, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { found } from "@/lib/eggs";
import type { Messages } from "@/lib/i18n";
import { emptyLayout, merged, moved, type Layout } from "@/lib/layout";
import { fill } from "@/lib/text";

type Part = { group: string; id: string; name: string; inner: boolean; hidden: boolean; left: number; top: number; width: number; height: number };
type Props = { layout: Layout; text: Messages["customize"]; onChange: (layout: Layout) => void; onClose: () => void };

const nameOf = (part: Element) =>
  (part.getAttribute("aria-label") ?? part.querySelector("h1, h2, h3")?.textContent ?? part.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);

function measure(hidden: string[]): Part[] {
  return [...document.querySelectorAll<HTMLElement>("[data-parts] > [data-part]")].map((part) => {
    const group = part.parentElement!.dataset.parts!;
    const id = part.dataset.part!;
    const { left, top, width, height } = part.getBoundingClientRect();
    const inner = Boolean(part.parentElement!.closest("[data-part]"));
    return { group, id, name: nameOf(part), inner, hidden: hidden.includes(`${group}/${id}`), left, top, width, height };
  });
}

/** Handles over every part of the page. The page itself can't be clicked meanwhile. */
export default function Customize({ layout, text, onChange, onClose }: Props) {
  const [parts, setParts] = useState<Part[]>([]);
  const [drag, setDrag] = useState<{ group: string; id: string; over?: string }>();
  const pointer = useRef({ x: 0, y: 0 });
  const done = useRef<HTMLButtonElement>(null);
  const dragging = Boolean(drag);

  useEffect(() => {
    const page = document.querySelectorAll("body > header, body > main, body > footer");
    page.forEach((element) => element.setAttribute("inert", ""));
    done.current?.focus();
    return () => page.forEach((element) => element.removeAttribute("inert"));
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);

  // The page scrolls and images load while this is open, so the handles follow every frame.
  useEffect(() => {
    let last = "";
    let frame = requestAnimationFrame(function loop() {
      if (dragging) {
        const { y } = pointer.current;
        if (y < 70) scrollBy(0, -12);
        else if (y > innerHeight - 130) scrollBy(0, 12);
      }
      const now = measure(layout.hidden);
      const text = JSON.stringify(now);
      if (text !== last) setParts(now);
      last = text;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [layout, dragging]);

  function change(next: Layout) {
    found("customize");
    onChange(next);
  }

  /** Moves a part to the place of another one in the same group. */
  function move(group: string, id: string, target: string) {
    const ids = merged(
      layout.order[group],
      parts.filter((p) => p.group === group).map((p) => p.id),
    );
    change({ ...layout, order: { ...layout.order, [group]: moved(ids, id, ids.indexOf(target)) } });
  }

  function step(part: Part, by: number) {
    const present = parts.filter((p) => p.group === part.group && (!p.hidden || p.id === part.id)).map((p) => p.id);
    const ids = merged(layout.order[part.group], present).filter((id) => present.includes(id));
    const target = ids[ids.indexOf(part.id) + by];
    if (target) move(part.group, part.id, target);
  }

  function onMove(event: React.PointerEvent) {
    if (!drag) return;
    const { clientX: x, clientY: y } = event;
    pointer.current = { x, y };
    const over = parts.find((p) => p.group === drag.group && !p.hidden && x >= p.left && x <= p.left + p.width && y >= p.top && y <= p.top + p.height)?.id;
    if (over !== drag.over) setDrag({ ...drag, over });
  }

  function onDrop() {
    if (drag?.over && drag.over !== drag.id) move(drag.group, drag.id, drag.over);
    setDrag(undefined);
  }

  const hidden = parts.filter((p) => p.hidden);
  const shown = parts.filter((p) => !p.hidden && p.height && p.top < innerHeight && p.top + p.height > 0);
  const tool = "grid size-9 place-items-center text-muted hover:text-text";
  return (
    <div className={`fixed inset-0 z-40 ${drag ? "cursor-grabbing" : ""}`}>
      {shown.map((part) => {
        const { group, id, name, inner, left, top, width, height } = part;
        const moving = drag?.group === group && drag.id === id;
        const target = drag?.group === group && drag.over === id && !moving;
        // Inner parts have their handle on the left, sections on the right.
        const outside = inner && left >= 82 && left < 140;
        return (
          <div
            key={`${group}/${id}`}
            className={`pointer-events-none absolute rounded-md border ${target ? "border-2 border-accent bg-accent/15" : moving ? "border-accent bg-ink/70" : inner ? "border-dashed border-line" : "border-dashed border-muted"}`}
            style={{ left, top, width, height }}
          >
            <div
              className="pointer-events-auto absolute flex overflow-hidden rounded-md border border-line bg-raised"
              style={inner ? { top: 0, left: outside ? -80 : 4 } : { top: Math.min(Math.max(4, 8 - top), height - 40), right: 4 }}
            >
              <button
                type="button"
                aria-label={fill(text.move, { name })}
                title={fill(text.move, { name })}
                className={`${tool} touch-none ${moving ? "cursor-grabbing" : "cursor-grab"}`}
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  pointer.current = { x: event.clientX, y: event.clientY };
                  setDrag({ group, id });
                }}
                onPointerMove={onMove}
                onPointerUp={onDrop}
                onPointerCancel={() => setDrag(undefined)}
                onKeyDown={(event) => {
                  const by = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
                  if (!by) return;
                  event.preventDefault();
                  step(part, by);
                }}
              >
                <GripVertical size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={fill(text.hide, { name })}
                title={fill(text.hide, { name })}
                className={tool}
                onClick={() => change({ ...layout, hidden: [...layout.hidden, `${group}/${id}`] })}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}

      <div role="region" aria-label={text.title} className="absolute inset-x-3 bottom-3 mx-auto flex max-w-4xl flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-accent bg-raised p-4 sm:px-5">
        <div className="min-w-56 flex-1">
          <p className="font-medium">{text.title}</p>
          <p className="text-sm text-muted">{text.text}</p>
        </div>
        <div className="flex gap-3">
          <button type="button" className="button-quiet" onClick={() => onChange(emptyLayout)}>
            {text.reset}
          </button>
          <button ref={done} type="button" className="button-main" onClick={onClose}>
            {text.done}
          </button>
        </div>
        {hidden.length > 0 && (
          <div className="flex max-h-24 w-full flex-wrap items-center gap-2 overflow-y-auto text-sm">
            <span className="text-muted">{text.hidden}</span>
            {hidden.map(({ group, id, name }) => (
              <button
                key={`${group}/${id}`}
                type="button"
                aria-label={fill(text.show, { name })}
                className="min-h-9 rounded-md border border-line px-3 hover:border-accent"
                onClick={() => change({ ...layout, hidden: layout.hidden.filter((h) => h !== `${group}/${id}`) })}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
