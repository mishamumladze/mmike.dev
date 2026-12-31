export const side = 9;
export const mineCount = 10;

export type Cell = { mine: boolean; near: number; open: boolean; flag: boolean };
export type Field = { cells: Cell[]; state: "new" | "playing" | "won" | "lost" };

export function newField(): Field {
  return { cells: Array.from({ length: side * side }, () => ({ mine: false, near: 0, open: false, flag: false })), state: "new" };
}

export function around(i: number): number[] {
  const x = i % side;
  const y = Math.floor(i / side);
  const found: number[] = [];
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && nx < side && ny >= 0 && ny < side) found.push(ny * side + nx);
    }
  return found;
}

/** Mines are placed after the first click, so it always opens an empty area. */
function lay(cells: Cell[], first: number, random: () => number): Cell[] {
  const safe = new Set([first, ...around(first)]);
  const places = cells.map((_, i) => i).filter((i) => !safe.has(i));
  const mines = new Set<number>();
  while (mines.size < mineCount) mines.add(places.splice(Math.floor(random() * places.length), 1)[0]);
  return cells.map((cell, i) => ({ ...cell, mine: mines.has(i), near: around(i).filter((n) => mines.has(n)).length }));
}

export function openCell(field: Field, i: number, random = Math.random): Field {
  if (field.state === "won" || field.state === "lost" || field.cells[i].flag || field.cells[i].open) return field;
  const cells = (field.state === "new" ? lay(field.cells, i, random) : field.cells).map((cell) => ({ ...cell }));
  if (cells[i].mine) return { cells: cells.map((cell) => (cell.mine ? { ...cell, open: true } : cell)), state: "lost" };
  const queue = [i];
  while (queue.length) {
    const next = queue.pop()!;
    const cell = cells[next];
    if (cell.open || cell.flag) continue;
    cell.open = true;
    if (cell.near === 0) queue.push(...around(next));
  }
  return { cells, state: cells.every((cell) => cell.mine || cell.open) ? "won" : "playing" };
}

export function flagCell(field: Field, i: number): Field {
  if (field.state === "won" || field.state === "lost" || field.cells[i].open) return field;
  return { ...field, cells: field.cells.map((cell, n) => (n === i ? { ...cell, flag: !cell.flag } : cell)) };
}
