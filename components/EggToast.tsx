"use client";

import { Egg } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { onFound, type EggId } from "@/lib/eggs";
import type { Messages } from "@/lib/i18n";
import { fill } from "@/lib/text";

/** A short note at the bottom whenever a visitor finds something for the first time. */
export function EggToast({ text }: { text: Messages["eggs"] }) {
  const [egg, setEgg] = useState<{ id: EggId; count: number }>();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => onFound(setEgg), []);
  useEffect(() => {
    if (!egg) return;
    // As a popover it's drawn above the terminal, which is a modal dialog.
    box.current?.hidePopover?.();
    box.current?.showPopover?.();
    const timer = setTimeout(() => {
      setEgg(undefined);
      box.current?.hidePopover?.();
    }, 5000);
    return () => clearTimeout(timer);
  }, [egg]);

  const total = Object.keys(text.list).length;
  return (
    <div
      ref={box}
      popover="manual"
      role="status"
      className="pointer-events-none fixed inset-x-4 top-auto bottom-4 max-sm:top-14 max-sm:bottom-auto z-50 mx-auto w-fit max-w-[calc(100vw-2rem)] bg-transparent text-text"
    >
      {egg && (
        <p key={egg.id} className="toast flex items-center gap-3 rounded-lg border border-accent bg-raised px-4 py-3">
          <Egg size={18} aria-hidden="true" className="shrink-0 text-accent" />
          <span>
            {fill(text.found, { n: egg.count, total, name: text.list[egg.id].name })}
            {egg.count >= total && <span className="block text-muted">{text.all}</span>}
          </span>
        </p>
      )}
    </div>
  );
}
