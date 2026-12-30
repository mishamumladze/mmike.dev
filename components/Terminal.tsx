"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { run, type Context } from "@/lib/commands";
import { hatch } from "@/lib/eggs";

const prompt = "guest@mmike:~$";

export function Terminal({ context, mail, base, onClose }: { context: Context; mail: string; base: string; onClose: () => void }) {
  const { text } = context;
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<string[]>([text.welcome]);
  const [input, setInput] = useState("");
  const history = useRef<string[]>([]);
  const position = useRef(-1);

  useEffect(() => {
    const element = dialog.current!;
    if (!element.open) element.showModal();
    field.current?.focus();
  }, []);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const typed = input.trim();
    setInput("");
    if (!typed) return;
    history.current.unshift(typed);
    position.current = -1;

    const { lines: output, effect } = run(typed, context);
    if (effect === "clear") return setLines([]);
    if (effect === "exit") return onClose();
    setLines((old) => [...old, `${prompt} ${typed}`, ...output].slice(-200));
    if (effect === "rain") {
      setTimeout(() => {
        onClose();
        hatch("rain");
      }, 500);
    } else if (effect === "monday" || effect === "light") {
      hatch(effect);
    } else if (effect === "mail") {
      location.href = `mailto:${mail}`;
    } else if (effect) {
      const target = `${base}/work/${effect.open}`;
      setTimeout(() => location.assign(target), 500);
    }
  }

  function browse(event: React.KeyboardEvent) {
    const step = event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    position.current = Math.max(-1, Math.min(history.current.length - 1, position.current + step));
    setInput(history.current[position.current] ?? "");
  }

  return (
    <dialog
      ref={dialog}
      aria-label={text.title}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
      className="m-auto w-[min(46rem,calc(100vw-2rem))] rounded-lg border border-line bg-ink text-text"
    >
      <div className="flex items-center justify-between border-b border-line py-1 pr-1 pl-4 text-sm">
        {text.title}
        <button type="button" onClick={onClose} aria-label={text.close} className="grid size-11 place-items-center text-muted hover:text-text">
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div ref={screen} className="h-[min(26rem,60vh)] overflow-y-auto p-4 font-mono text-sm">
        <div role="log">
          {lines.map((line, i) => (
            <p key={i} className={`whitespace-pre-wrap ${line.startsWith(prompt) ? "text-muted" : ""}`}>
              {line}
            </p>
          ))}
        </div>
        <form onSubmit={submit} className="flex gap-2">
          <span className="shrink-0 text-accent" aria-hidden="true">
            {prompt}
          </span>
          <input
            ref={field}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={browse}
            aria-label={text.input}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="w-full min-w-0 bg-transparent caret-accent outline-none max-sm:text-base"
          />
        </form>
      </div>
    </dialog>
  );
}
