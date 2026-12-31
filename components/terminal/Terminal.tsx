"use client";

import { Maximize2, Minimize2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { person } from "@/lib/data";
import { installDoom, removeDoom } from "@/lib/doom";
import { found, foundEggs, send, type Signal } from "@/lib/eggs";
import { href, type Locale } from "@/lib/i18n";
import { complete, nextCommands, packages, run, themes, type Line, type PackageId, type Program, type State, type Table, type Theme } from "@/lib/shell";
import { fill } from "@/lib/text";
import { makeWorld } from "@/lib/world";
import { Marshrutka } from "./Marshrutka";

const loadGame = { doom: () => import("./Doom"), snake: () => import("./Snake"), win95: () => import("./Win95") };
const Doom = lazy(() => loadGame.doom().then((m) => ({ default: m.Doom })));
const Snake = lazy(() => loadGame.snake().then((m) => ({ default: m.Snake })));
const Win95 = lazy(() => loadGame.win95().then((m) => ({ default: m.Win95 })));

/** Kept while the page is open, so closing the window loses nothing. */
const session: { lines: Line[]; cwd: string; history: string[]; table: Table } = { lines: [], cwd: "", history: [], table: {} };

function load<T>(key: string, allowed: readonly T[]): T[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((v) => allowed.includes(v)) : [];
  } catch {
    return [];
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
/** Things that happen on the page itself, so the terminal closes first. */
const onPage: Signal[] = ["rain", "crash", "dog", "customize"];
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));
const megabytes = (bytes: number) => (bytes / 1_000_000).toFixed(1);

export default function Terminal({ locale, onClose }: { locale: Locale; onClose: () => void }) {
  const world = useMemo(() => makeWorld(locale), [locale]);
  const { text } = world;
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const open = useRef(true);

  const [lines, setLines] = useState(session.lines);
  const [cwd, setCwd] = useState(session.cwd);
  const [table, setTable] = useState(session.table);
  const [input, setInput] = useState("");
  const [installed, setInstalled] = useState<PackageId[]>([]);
  const [theme, setTheme] = useState<Theme>("amber");
  const [busy, setBusy] = useState(false);
  const [program, setProgram] = useState<Program>();
  const [big, setBig] = useState(false);
  const position = useRef(-1);
  const prompt = `guest@mmike:~${cwd && `/${cwd}`}$`;

  const print = useCallback((...added: Line[]) => {
    session.lines = [...session.lines, ...added].slice(-400);
    setLines(session.lines);
  }, []);
  const replaceLast = useCallback((line: Line) => {
    session.lines = [...session.lines.slice(0, -1), line];
    setLines(session.lines);
  }, []);

  useEffect(() => {
    open.current = true;
    const element = dialog.current!;
    if (!element.open) element.showModal();
    field.current?.focus();
    setInstalled(load("packages", Object.keys(packages) as PackageId[]));
    setTheme(load("theme", themes)[0] ?? "amber");
    if (!session.lines.length) {
      const eggs = foundEggs().length;
      const back = fill(text.back, { n: eggs, total: Object.keys(world.eggText).length });
      print({ text: text.welcome }, ...(eggs > 1 ? [{ text: back, tone: "muted" as const }] : []));
    }
    found("terminal");
    return () => {
      open.current = false;
    };
  }, [print, text, world]);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines, busy]);

  useEffect(() => {
    if (!program && !busy) field.current?.focus();
  }, [program, busy]);

  async function install(name: PackageId) {
    setBusy(true);
    const { version, bytes } = packages[name];
    const progress = (now: number) => {
      const filled = Math.round((Math.min(now, bytes) / bytes) * 24);
      const size = name === "doom" ? ` ${megabytes(now)} / ${megabytes(bytes)} MB` : "";
      return { text: `[${"#".repeat(filled)}${".".repeat(24 - filled)}]${size}` };
    };
    print({ text: "Packages: +1" }, progress(0));
    const start = performance.now();
    try {
      if (name === "doom") {
        await Promise.all([installDoom((now) => replaceLast(progress(now))), loadGame.doom()]);
      } else {
        if (name === "snake" || name === "win95") await loadGame[name]();
        for (let i = 1; i <= 6; i++) {
          await pause(70);
          replaceLast(progress((bytes / 6) * i));
        }
      }
      const seconds = ((performance.now() - start) / 1000).toFixed(1);
      print({ text: `+ ${name} ${version}`, tone: "accent" }, { text: `Done in ${seconds}s using pnpm` }, { text: fill(text.pnpm.installed, { name }) });
      if (name === "doom") print({ text: text.doom.credit, tone: "muted" });
      setInstalled((old) => {
        const next = [...old.filter((n) => n !== name), name];
        save("packages", next);
        return next;
      });
    } catch {
      print({ text: fill(text.pnpm.failed, { name }) });
    }
    setBusy(false);
  }

  const go = useCallback(
    (path: string) => {
      if (!open.current) return;
      onClose();
      router.push(href(locale, path));
    },
    [locale, onClose, router],
  );

  function enter(typed: string) {
    setInput("");
    position.current = -1;
    print({ text: `${prompt} ${typed}`, tone: "input" });
    if (!typed) return;

    const state: State = {
      cwd,
      installed,
      eggs: foundEggs(),
      history: session.history,
      minutes: Math.floor(performance.now() / 60_000),
      monday: "monday" in document.documentElement.dataset,
      theme,
      table,
    };
    const result = run(typed, world, state);
    session.history = [...session.history, typed].slice(-100);
    print(...result.lines);
    if (result.egg) found(result.egg);
    if (result.table) {
      session.table = { ...table, ...result.table };
      setTable(session.table);
    }
    if (result.cwd !== undefined) {
      session.cwd = result.cwd;
      setCwd(result.cwd);
    }

    const { effect } = result;
    switch (effect?.type) {
      case "clear":
        session.lines = [];
        return setLines([]);
      case "exit":
        return onClose();
      case "mail":
        location.href = `mailto:${person.email}`;
        return;
      case "theme":
        save("theme", [effect.name]);
        return setTheme(effect.name);
      case "signal":
        if (!onPage.includes(effect.name)) return send(effect.name);
        setTimeout(() => {
          if (open.current) onClose();
          send(effect.name);
        }, 700);
        return;
      case "go":
        setTimeout(() => go(effect.path), 400);
        return;
      case "install":
        return void install(effect.name);
      case "remove": {
        if (effect.name === "doom") void removeDoom();
        const next = installed.filter((n) => n !== effect.name);
        save("packages", next);
        return setInstalled(next);
      }
      case "run":
        if (effect.name !== "snake") found(effect.name);
        return setProgram(effect.name);
    }
  }

  function onKey(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab" && !event.shiftKey && input.trim()) {
      event.preventDefault();
      const { input: next, options } = complete(input, world, { cwd, installed } as State);
      setInput(next);
      if (options.length) print({ text: `${prompt} ${input}`, tone: "input" }, { text: options.join("  "), tone: "muted" });
    } else if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      session.lines = [];
      setLines([]);
    } else if (event.ctrlKey && event.key.toLowerCase() === "c" && !String(getSelection())) {
      event.preventDefault();
      print({ text: `${prompt} ${input}^C`, tone: "input" });
      setInput("");
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const { history } = session;
      position.current = Math.max(-1, Math.min(history.length - 1, position.current + (event.key === "ArrowUp" ? 1 : -1)));
      setInput(history.at(-1 - position.current) && position.current >= 0 ? history.at(-1 - position.current)! : "");
    }
  }

  const quitDoom = useCallback(
    (crashed?: boolean) => {
      setProgram(undefined);
      if (crashed) print({ text: text.doom.crashed });
    },
    [print, text],
  );
  const quitSnake = useCallback(
    (n: number, won: boolean) => {
      setProgram(undefined);
      print({ text: won ? text.snake.won : fill(text.snake.over, { n, total: 33 }) });
    },
    [print, text],
  );
  const endRide = useCallback(() => {
    setProgram(undefined);
    print({ text: text.marshrutka });
  }, [print, text]);

  const quitProgram = useCallback(() => setProgram(undefined), []);

  const suggestions = [...nextCommands(table), "help", "projects", "git log", "neofetch", ...(installed.includes("doom") ? ["doom"] : ["pnpm add doom"])];
  const title = "grid size-11 place-items-center text-muted hover:text-text";
  return (
    <dialog
      ref={dialog}
      data-theme={theme}
      aria-label={text.title}
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && !program && onClose()}
      className={`terminal m-auto flex flex-col overflow-hidden border-line bg-ink text-text max-sm:h-dvh max-sm:max-h-none max-sm:w-screen max-sm:max-w-none sm:rounded-lg sm:border ${
        big ? "sm:h-[calc(100dvh-2rem)] sm:max-h-none sm:w-[calc(100vw-2rem)] sm:max-w-none" : "sm:h-[min(40rem,85dvh)] sm:w-[min(56rem,calc(100vw-2rem))]"
      }`}
    >
      <div className="flex items-center border-b border-line pr-1 pl-4 text-sm" onDoubleClick={() => setBig(!big)}>
        <span className="mr-auto truncate">{program ?? `${text.title}: ~${cwd && `/${cwd}`}`}</span>
        <button type="button" onClick={() => setBig(!big)} aria-label={big ? text.smaller : text.bigger} title={big ? text.smaller : text.bigger} className={`${title} max-sm:hidden`}>
          {big ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
        </button>
        <button type="button" onClick={onClose} aria-label={text.close} title={text.close} className={title}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {program ? (
        <div className="min-h-0 flex-1">
          <Suspense fallback={<p className="p-4 font-mono text-sm">...</p>}>
            {program === "doom" && <Doom text={text.doom} onQuit={quitDoom} />}
            {program === "snake" && <Snake text={text.snake} onQuit={quitSnake} />}
            {program === "win95" && <Win95 text={text.win95} projects={world.projects} onGo={go} onQuit={quitProgram} />}
            {program === "marshrutka" && <Marshrutka onEnd={endRide} />}
          </Suspense>
        </div>
      ) : (
        <>
          <div
            ref={screen}
            className="min-h-0 flex-1 overflow-y-auto p-4 font-mono text-[0.8125rem] leading-relaxed sm:text-sm"
            onClick={() => !String(getSelection()) && field.current?.focus({ preventScroll: true })}
          >
            <div role="log">
              {lines.map((line, i) => (
                <Output key={i} line={line} locale={locale} />
              ))}
            </div>
            {!busy && (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  enter(input.trim());
                }}
                className="flex gap-2"
              >
                <span className="shrink-0 text-accent max-sm:max-w-[50vw] max-sm:truncate" aria-hidden="true">
                  {prompt}
                </span>
                <input
                  ref={field}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={onKey}
                  aria-label={text.input}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  className="w-full min-w-0 bg-transparent caret-accent outline-none max-sm:text-base"
                />
              </form>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto border-t border-line px-4 py-2 font-mono text-sm">
            {suggestions.map((command) => (
              <button
                key={command}
                type="button"
                disabled={busy}
                onClick={() => enter(command)}
                className="min-h-9 shrink-0 rounded-md border border-line px-3 text-muted transition-colors hover:border-accent hover:text-text disabled:opacity-50"
              >
                {command}
              </button>
            ))}
          </div>
        </>
      )}
    </dialog>
  );
}

const tones = { muted: "text-muted", accent: "text-accent", input: "mt-2 text-muted" };

function Output({ line, locale }: { line: Line; locale: Locale }) {
  const target = line.href?.startsWith("/") ? href(locale, line.href) : line.href;
  const content = target ? (
    <a href={target} className="link">
      {line.text}
    </a>
  ) : (
    line.text
  );
  const tone = line.tone ? tones[line.tone] : "";
  if (line.left === undefined) return <p className={`min-h-[1.6em] whitespace-pre-wrap ${tone}`}>{content}</p>;
  return (
    <p className={`flex gap-3 ${tone}`}>
      <span className="min-w-[6.5rem] shrink-0 text-accent sm:min-w-[8rem]">{line.left}</span>
      <span className="min-w-0">{content}</span>
    </p>
  );
}
