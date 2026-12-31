"use client";

import { useState } from "react";
import type { Messages } from "@/lib/i18n";
import { flagCell, mineCount, newField, openCell, side, type Cell } from "@/lib/mines";
import { fill } from "@/lib/text";
import css from "./win95.module.css";

const colors = ["", "#0000ff", "#007b00", "#e00000", "#00007b", "#7b0000", "#006f6f", "#000000", "#555555"];

export function Mines({ text }: { text: Messages["terminal"]["win95"] }) {
  const [field, setField] = useState(newField);
  const [flags, setFlags] = useState(false);
  const { cells, state } = field;
  const left = mineCount - cells.filter((cell) => cell.flag).length;
  const over = state === "won" || state === "lost";

  const describe = (cell: Cell) => (cell.flag ? text.flagged : !cell.open ? text.closed : cell.mine ? text.mine : cell.near ? String(cell.near) : text.empty);

  return (
    <>
      <div className={`${css.panel} ${css.sunken}`}>
        <span className={css.count} aria-label={fill(text.minesLeft, { n: left })}>
          {left}
        </span>
        <button type="button" className={`${css.raised} px-2 py-0.5`} onClick={() => setField(newField())}>
          {text.again}
        </button>
        <button type="button" aria-pressed={flags} className={`${css.raised} ${flags ? css.pressed : ""} px-2 py-0.5`} onClick={() => setFlags(!flags)}>
          {text.flagMode}
        </button>
      </div>
      <div className={`${css.grid} ${css.sunken}`} role="group" aria-label={text.field}>
        {cells.map((cell, i) => (
          <button
            key={i}
            type="button"
            aria-label={fill(text.cell, { row: Math.floor(i / side) + 1, column: (i % side) + 1, state: describe(cell) })}
            className={`${css.cell} ${cell.open ? css.open : css.raised} ${cell.open && cell.mine ? css.boom : ""}`}
            style={{ color: cell.open ? colors[cell.near] : "#d11" }}
            onClick={() => setField((old) => (flags ? flagCell(old, i) : openCell(old, i)))}
            onContextMenu={(event) => {
              event.preventDefault();
              setField((old) => flagCell(old, i));
            }}
          >
            {cell.flag ? <Flag /> : cell.open && cell.mine ? <Mine /> : cell.open && cell.near > 0 ? cell.near : ""}
          </button>
        ))}
      </div>
      <p className="mt-2 min-h-[2.7em]" aria-live="polite">
        {over ? text[state] : text.hint}
      </p>
    </>
  );
}

const Flag = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 2v11M4 14h9" stroke="#000" strokeWidth="2" />
    <path d="M8 1L2 4.500 8 8z" fill="#d11" />
  </svg>
);

const Mine = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13" stroke="#000" strokeWidth="1.500" />
    <circle cx="8" cy="8" r="4.500" />
  </svg>
);
