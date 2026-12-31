"use client";

import { useEffect, useRef, useState } from "react";
import type { Messages } from "@/lib/i18n";
import type { World } from "@/lib/shell";
import { dayAndTime } from "@/lib/tbilisi";
import { fill } from "@/lib/text";
import { Mines } from "./Mines";
import css from "./win95.module.css";

type Text = Messages["terminal"]["win95"];
type AppId = "computer" | "bin" | "mines" | "notes";
type Open = { id: AppId; x: number; y: number };
type Props = { text: Text; projects: World["projects"]; onGo: (path: string) => void; onQuit: () => void };

const apps: AppId[] = ["computer", "bin", "mines", "notes"];
const widths: Record<AppId, number> = { computer: 320, bin: 290, mines: 286, notes: 330 };
const deleted = ["monday.exe", "package-lock.json", "Internet Explorer", "sleep-schedule.xls"];

export function Win95({ text, projects, onGo, onQuit }: Props) {
  // The last window is the one on top.
  const [windows, setWindows] = useState<Open[]>([]);
  const [menu, setMenu] = useState(false);
  const [off, setOff] = useState(false);
  const [time, setTime] = useState("");
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tick = () => setTime(dayAndTime(new Date(), "en").time);
    tick();
    const timer = setInterval(tick, 5000);
    screen.current?.focus();
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!off && event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      if (off) onQuit();
      else if (menu) setMenu(false);
      else if (windows.length) setWindows(windows.slice(0, -1));
      else setOff(true);
    }
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [off, menu, windows, onQuit]);

  const close = (id: AppId) => setWindows((old) => old.filter((w) => w.id !== id));
  const front = (id: AppId) => setWindows((old) => (old.at(-1)?.id === id ? old : [...old.filter((w) => w.id !== id), old.find((w) => w.id === id)!]));
  function open(id: AppId) {
    setMenu(false);
    if (windows.some((w) => w.id === id)) return front(id);
    const { clientWidth, clientHeight } = screen.current!;
    const step = windows.length * 24;
    const x = Math.max(4, Math.min(clientWidth - widths[id] - 8, 110 + step));
    // On phones the icons are a row at the top, and windows open below it.
    const y = clientWidth < 640 ? 84 + step : Math.max(4, Math.min(clientHeight - 380, 16 + step));
    setWindows([...windows, { id, x, y }]);
  }

  if (off) {
    return (
      <button type="button" className={css.off} onClick={onQuit} autoFocus>
        {text.safe}
        <small>{text.safeHint}</small>
      </button>
    );
  }

  return (
    <div ref={screen} className={css.screen} role="application" aria-label={text.screen} tabIndex={-1} onPointerDown={(event) => event.target === screen.current && setMenu(false)}>
      <div className={css.icons}>
        {apps.map((id) => (
          <button key={id} type="button" className={css.icon} onClick={() => open(id)}>
            <Icon id={id} size={34} />
            <span>{text[id]}</span>
          </button>
        ))}
      </div>

      {windows.map(({ id, x, y }, i) => (
        <Window
          key={id}
          id={id}
          x={x}
          y={y}
          z={i + 1}
          active={i === windows.length - 1}
          title={text[id]}
          closeLabel={fill(text.close, { name: text[id] })}
          onFront={() => front(id)}
          onClose={() => close(id)}
          onMove={(nx, ny) => setWindows((old) => old.map((w) => (w.id === id ? { ...w, x: nx, y: ny } : w)))}
        >
          {id === "mines" && <Mines text={text} />}
          {id === "bin" && <Bin text={text} />}
          {id === "notes" && (
            <div className={`${css.page} ${css.sunken}`}>
              {Object.values(text.readme).map((line) => (
                <p key={line} className="mb-3 last:mb-0">
                  {line}
                </p>
              ))}
            </div>
          )}
          {id === "computer" && (
            <>
              <p className="mb-2">{text.projects}</p>
              <ul className={`${css.page} ${css.sunken}`}>
                {projects.map((project) => (
                  <li key={project.id}>
                    <button type="button" onClick={() => onGo(`/projects/${project.slug}`)}>
                      <Icon id="folder" size={18} />
                      {project.name}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Window>
      ))}

      {menu && (
        <div className={`${css.menu} ${css.raised}`}>
          <span aria-hidden="true">Mishadows 95</span>
          <div>
            {apps.map((id) => (
              <button key={id} type="button" onClick={() => open(id)}>
                <Icon id={id} size={22} />
                {text[id]}
              </button>
            ))}
            <hr className="border-[#808080]" />
            <button type="button" onClick={() => setOff(true)}>
              <Icon id="off" size={22} />
              {text.shutDown}
            </button>
          </div>
        </div>
      )}
      <div className={`${css.taskbar} ${css.raised}`}>
        <button type="button" className={`${css.raised} ${menu ? css.pressed : ""} shrink-0 font-bold!`} aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <Icon id="start" size={18} />
          {text.start}
        </button>
        {apps
          .filter((id) => windows.some((w) => w.id === id))
          .map((id) => (
            <button key={id} type="button" className={`${css.raised} ${windows.at(-1)?.id === id ? css.pressed : ""}`} onClick={() => front(id)} aria-label={text[id]}>
              <Icon id={id} size={16} />
              <span className="max-sm:hidden">{text[id]}</span>
            </button>
          ))}
        <span className={`${css.clock} ${css.sunken}`}>{time}</span>
      </div>
    </div>
  );
}

type WindowProps = {
  id: AppId;
  x: number;
  y: number;
  z: number;
  active: boolean;
  title: string;
  closeLabel: string;
  onFront: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
};

function Window({ id, x, y, z, active, title, closeLabel, onFront, onClose, onMove, children }: WindowProps) {
  const box = useRef<HTMLElement>(null);
  const grab = useRef<{ x: number; y: number }>(undefined);

  function drag(event: React.PointerEvent) {
    if (!grab.current) return;
    const area = box.current!.parentElement!;
    const nx = event.clientX - grab.current.x;
    const ny = event.clientY - grab.current.y;
    // The title bar always stays reachable.
    onMove(Math.max(60 - widths[id], Math.min(area.clientWidth - 60, nx)), Math.max(0, Math.min(area.clientHeight - 70, ny)));
  }

  return (
    <section
      ref={box}
      aria-label={title}
      className={`${css.window} ${css.raised} ${active ? css.active : ""}`}
      style={{ width: widths[id], transform: `translate(${x}px, ${y}px)`, zIndex: z }}
      onPointerDown={onFront}
    >
      <div
        className={css.title}
        onPointerDown={(event) => {
          if ((event.target as Element).closest("button")) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          grab.current = { x: event.clientX - x, y: event.clientY - y };
        }}
        onPointerMove={drag}
        onPointerUp={() => (grab.current = undefined)}
        onPointerCancel={() => (grab.current = undefined)}
      >
        <Icon id={id} size={16} />
        <span>{title}</span>
        <button type="button" className={css.raised} onClick={onClose} aria-label={closeLabel}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 1l8 8M9 1L1 9" stroke="#000" strokeWidth="2" />
          </svg>
        </button>
      </div>
      <div className={css.body}>{children}</div>
    </section>
  );
}

function Bin({ text }: { text: Text }) {
  const [message, setMessage] = useState(text.binHint);
  return (
    <>
      <ul className={`${css.page} ${css.sunken}`}>
        {deleted.map((name) => (
          <li key={name}>
            <button type="button" onClick={() => setMessage(fill(text.restore, { name }))}>
              <Icon id="notes" size={18} />
              {name}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 min-h-[2.7em]" aria-live="polite">
        {message}
      </p>
    </>
  );
}

/** Drawn for this site, in the spirit of the time. */
function Icon({ id, size }: { id: AppId | "folder" | "start" | "off"; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" shapeRendering="crispEdges" className="shrink-0">
      {id === "computer" && (
        <>
          <path d="M4 3h24v18H4z" fill="#d6d6d6" stroke="#000" />
          <path d="M7 6h18v12H7z" fill="#008b8b" stroke="#555" />
          <path d="M9 8h6v2H9z" fill="#fff" />
          <path d="M2 23h28v6H2z" fill="#d6d6d6" stroke="#000" />
          <path d="M20 25h7v2h-7z" fill="#444" />
        </>
      )}
      {id === "bin" && (
        <>
          <path d="M7 9h18l-2 20H9z" fill="#dfe7e7" stroke="#000" />
          <path d="M5 6h22v3H5zM13 3h6v3h-6z" fill="#b8c4c4" stroke="#000" />
          <path d="M12 12v14M16 12v14M20 12v14" stroke="#5d6b6b" strokeWidth="2" />
        </>
      )}
      {id === "mines" && (
        <>
          <path d="M16 3v26M3 16h26M7 7l18 18M25 7L7 25" stroke="#000" strokeWidth="2" />
          <circle cx="16" cy="16" r="8.500" fill="#111" />
          <path d="M12 11h4v4h-4z" fill="#fff" />
        </>
      )}
      {id === "notes" && (
        <>
          <path d="M6 2h15l6 6v22H6z" fill="#fff" stroke="#000" />
          <path d="M21 2v6h6" fill="#ccc" stroke="#000" />
          <path d="M10 13h13M10 17h13M10 21h13M10 25h8" stroke="#000080" strokeWidth="1.500" />
        </>
      )}
      {id === "folder" && <path d="M2 8h11l3 3h14v17H2z" fill="#f4cf5b" stroke="#6b5200" />}
      {id === "start" && (
        <>
          <path d="M4 6h10v9H4z" fill="#e8a33d" />
          <path d="M17 6h11v9H17z" fill="#b3261e" />
          <path d="M4 18h10v9H4z" fill="#1c4fa0" />
          <path d="M17 18h11v9H17z" fill="#1f7a3d" />
        </>
      )}
      {id === "off" && <path d="M16 3v13M9 8a11 11 0 1 0 14 0" fill="none" stroke="currentColor" strokeWidth="4" />}
    </svg>
  );
}
