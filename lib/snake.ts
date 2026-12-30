export const alphabet = [..."აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ"];
export const columns = 24;
export const rows = 15;

export type Point = { x: number; y: number };
export type Game = { body: Point[]; way: Point; food: Point; eaten: number; state: "playing" | "over" | "won" };

export function newGame(random = Math.random): Game {
  const body = [6, 5, 4].map((x) => ({ x, y: 7 }));
  return { body, way: { x: 1, y: 0 }, food: place(body, random), eaten: 0, state: "playing" };
}

function place(body: Point[], random: () => number): Point {
  const free: Point[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) if (!body.some((p) => p.x === x && p.y === y)) free.push({ x, y });
  return free[Math.floor(random() * free.length)];
}

/** One move. The snake goes through walls, only its own body is dangerous. */
export function step(game: Game, way: Point, random = Math.random): Game {
  if (game.state !== "playing") return game;
  // It can't turn back on itself.
  const next = way.x === -game.way.x && way.y === -game.way.y ? game.way : way;
  const head = { x: (game.body[0].x + next.x + columns) % columns, y: (game.body[0].y + next.y + rows) % rows };
  const eats = head.x === game.food.x && head.y === game.food.y;
  const tail = eats ? game.body : game.body.slice(0, -1);
  if (tail.some((p) => p.x === head.x && p.y === head.y)) return { ...game, state: "over" };
  const body = [head, ...tail];
  if (!eats) return { ...game, way: next, body };
  const eaten = game.eaten + 1;
  if (eaten === alphabet.length) return { ...game, way: next, body, eaten, state: "won" };
  return { ...game, way: next, body, eaten, food: place(body, random) };
}
