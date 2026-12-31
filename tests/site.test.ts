import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { contacts, projects } from "../lib/data.ts";
import { notes, shares } from "../lib/github.ts";
import { layoutCss, merged, moved, parseLayout } from "../lib/layout.ts";
import { around, flagCell, mineCount, newField, openCell } from "../lib/mines.ts";
import { repaired, story } from "../lib/nightshift.ts";
import { complete, nextCommands, resolve, run, type State, type World } from "../lib/shell.ts";
import { alphabet, newGame, step } from "../lib/snake.ts";
import { daysUntilMonday, moment } from "../lib/tbilisi.ts";
import { fill, hasText, overlay, type Tree } from "../lib/text.ts";

const load = (locale: string) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));
const en = load("en");

function flatten(tree: Tree, prefix = ""): [string, unknown][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "object" && !Array.isArray(value) ? flatten(value, `${prefix}${key}.`) : [[prefix + key, value] as [string, unknown]],
  );
}
const names = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

test("English messages are plain strings, which is what the translate script handles", () => {
  for (const [key, value] of flatten(en)) assert.ok(typeof value === "string" && value.trim(), key);
});

for (const locale of ["ru", "ka"]) {
  test(`${locale} only uses known keys and keeps every {placeholder}`, () => {
    const source = new Map(flatten(en));
    for (const [key, value] of flatten(load(locale))) {
      assert.ok(source.has(key), `${key} does not exist in en.json`);
      assert.deepEqual(names(value as string), names(source.get(key) as string), key);
    }
  });
}

test("missing and empty translations fall back to English", () => {
  const base = { a: "one", b: { c: "two", d: "three" } };
  assert.deepEqual(overlay(base, { b: { c: "2", d: " " } }), { a: "one", b: { c: "2", d: "three" } });
  assert.equal(hasText({}), false);
  assert.equal(hasText({ a: { b: "" } }), false);
  assert.equal(hasText({ a: { b: "x" } }), true);
});

test("fill replaces known names and leaves unknown ones", () => {
  assert.equal(fill("{a} and {b}", { a: 1 }), "1 and {b}");
});

test("Monday is counted in Tbilisi time", () => {
  assert.equal(daysUntilMonday(new Date("2027-01-04T10:00:00Z")), 0);
  assert.equal(daysUntilMonday(new Date("2027-01-03T19:59:00Z")), 1);
  assert.equal(daysUntilMonday(new Date("2027-01-03T20:00:00Z")), 0); // already Monday at UTC+4
  assert.equal(daysUntilMonday(new Date("2027-01-05T10:00:00Z")), 6);
});

test("the footer notes special moments in Tbilisi", () => {
  assert.equal(moment(new Date("2026-12-31T10:00:00Z")), "newYear");
  assert.equal(moment(new Date("2027-03-10T23:30:00Z")), "late"); // 03:30 at UTC+4
  assert.equal(moment(new Date("2027-03-10T10:00:00Z")), undefined);
});

test("every project has texts, a unique page and saved GitHub data", () => {
  const saved = JSON.parse(readFileSync(new URL("../lib/github.json", import.meta.url), "utf8"));
  assert.equal(new Set(projects.map((p) => p.slug)).size, projects.length);
  for (const project of projects) {
    const copy = en.projects[project.id];
    assert.ok(copy.summary && copy.why && copy.note, project.id);
    assert.equal(Object.keys(copy.shots ?? {}).length, project.shots.length, project.id);
    assert.ok(saved[project.repo], project.repo);
  }
});

test("contact links point to the right accounts", () => {
  const url = Object.fromEntries(contacts.map((c) => [c.id, c.url]));
  assert.equal(url.whatsapp, "https://wa.me/995595505402");
  assert.equal(url.phone, "tel:+995595505402");
  assert.equal(url.telegram, "https://t.me/misha_mumladze");
});

test("release notes become plain text", () => {
  const markdown = "# v1\n\nIntro\n\n- **Fast:** see [docs](https://x.y)\n- Uses `code`\n\n## More\n- not this";
  assert.deepEqual(notes(markdown), ["Fast: see docs", "Uses code"]);
  assert.deepEqual(shares({ Rust: 990, CSS: 9, HTML: 1 }), [["Rust", 99], ["CSS", 1]]);
});

const world: World = {
  text: en.terminal,
  eggText: en.eggs.list,
  projects: [{ id: "oxet", name: "Oxet Task Manager", slug: "oxet-task-manager", summary: "x" }],
  pages: { home: "/", about: "/about" },
  contacts: [],
  skills: [],
  rules: ["Done beats perfect."],
  commits: [{ project: "Oxet Task Manager", title: "x", date: "2026-12-29T00:00:00Z", url: "https://x.y" }],
  files: { "about.txt": ["me"], "projects/oxet.txt": ["Oxet"], ".secrets/todo.txt": ["sleep"] },
  dependencies: { next: "^16.0.0" },
};
const state: State = { cwd: "", installed: [], eggs: [], history: [], minutes: 0, monday: false, theme: "amber", table: {} };
const go = (input: string, change: Partial<State> = {}) => run(input, world, { ...state, ...change });
const said = (input: string, change?: Partial<State>) => go(input, change).lines.map((l) => l.text).join("\n");

test("terminal: opening projects and pages", () => {
  const effect = { type: "go", path: "/projects/oxet-task-manager" };
  assert.deepEqual(go("open oxet").effect, effect);
  assert.deepEqual(go("open Oxet Task Manager").effect, effect);
  assert.deepEqual(go("open about").effect, { type: "go", path: "/about" });
  assert.equal(go("open constructor").effect, undefined);
});

test("terminal: files and folders", () => {
  assert.equal(said("ls"), "about.txt\nprojects/");
  assert.match(said("ls -a"), /\.secrets\//);
  assert.equal(said("cat projects/oxet.txt"), "Oxet");
  assert.equal(said("cat ../about.txt", { cwd: "projects" }), "me");
  assert.equal(go("cd projects").cwd, "projects");
  assert.equal(go("cd", { cwd: "projects" }).cwd, "");
  assert.equal(go("cd nowhere").cwd, undefined);
  assert.equal(said("cd .."), en.terminal.outside);
  assert.equal(resolve("projects", "~/a/../b"), "b");
  assert.equal(resolve("", "/etc/passwd"), null);
});

test("terminal: DOOM has to be installed first", () => {
  assert.equal(go("doom").effect, undefined);
  assert.match(said("doom"), /pnpm add doom/);
  assert.deepEqual(go("pnpm add doom").effect, { type: "install", name: "doom" });
  assert.deepEqual(go("winget install doom").effect, { type: "install", name: "doom" });
  assert.deepEqual(go("doom", { installed: ["doom"] }).effect, { type: "run", name: "doom" });
  assert.equal(go("pnpm add doom", { installed: ["doom"] }).effect, undefined);
  assert.deepEqual(go("pnpm remove doom", { installed: ["doom"] }).effect, { type: "remove", name: "doom" });
  assert.equal(go("npm install doom").effect, undefined);
  assert.equal(go("npm install doom").egg, "npm");
});

test("terminal: odds and ends", () => {
  assert.deepEqual(go("sudo hire-me").effect, { type: "mail" });
  assert.equal(go("sudo reboot").effect, undefined);
  assert.equal(go("taskkill monday").effect, undefined);
  assert.deepEqual(go("taskkill /f /im monday.exe", { monday: true }).effect, { type: "signal", name: "endMonday" });
  assert.equal(go("theme gold").effect, undefined);
  assert.deepEqual(go("theme dos").effect, { type: "theme", name: "dos" });
  assert.match(said("constructor"), /constructor/);
  assert.match(said("cowsay hi", { installed: ["cowsay"] }), /\| hi \|/);
});

test("terminal: Tab completion", () => {
  assert.equal(complete("neo", world, state).input, "neofetch ");
  assert.equal(complete("cat proj", world, state).input, "cat projects/");
  assert.equal(complete("cat projects/o", world, state).input, "cat projects/oxet.txt ");
  assert.equal(complete("pnpm add d", world, state).input, "pnpm add doom ");
  assert.ok(complete("p", world, state).options.length > 1);
});

test("snake: walls wrap, letters count, biting yourself ends it", () => {
  assert.equal(alphabet.length, 33);
  let game = { ...newGame(() => 0), food: { x: 7, y: 7 } };
  game = step(game, game.way, () => 0);
  assert.equal(game.eaten, 1);
  assert.equal(game.body.length, 4);
  assert.deepEqual(step(game, { x: -1, y: 0 }).body[0], { x: 8, y: 7 }); // no turning back
  const edge = step({ ...game, body: [{ x: 23, y: 2 }] }, { x: 1, y: 0 });
  assert.equal(edge.body[0].x, 0);
  const loop = [{ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 6, y: 6 }, { x: 6, y: 5 }, { x: 6, y: 4 }];
  assert.equal(step({ ...game, body: loop, way: { x: 0, y: -1 } }, { x: 1, y: 0 }).state, "over");
  assert.equal(step({ ...game, body: [{ x: 1, y: 1 }], food: { x: 2, y: 1 }, eaten: 32 }, { x: 1, y: 0 }).state, "won");
});

/** Types commands one after another, keeping what is on the table. */
function play(...inputs: string[]) {
  let table: State["table"] = {};
  let last = go("echo");
  for (const input of inputs) {
    last = go(input, { installed: ["nightshift"], table });
    table = { ...table, ...last.table };
  }
  return { ...last, table };
}

test("terminal: ten khinkali, no fork", () => {
  const eat = Array<string>(9).fill("eat");
  assert.equal(said("eat"), en.terminal.khinkali.none);
  assert.equal(play("khinkali", ...eat).egg, undefined);
  assert.equal(play("khinkali", ...eat, "eat").egg, "khinkali");
  assert.equal(play("khinkali", ...eat, "eat with fork").table.plate, 0);
  assert.equal(play("khinkali", ...eat, "eat").table.plate, undefined);
});

test("terminal: every toast is longer than the last, and the feast ends", () => {
  const toasts = Object.values<string>(en.terminal.supra.toasts);
  for (let i = 1; i < toasts.length; i++) assert.ok(toasts[i].length > toasts[i - 1].length, toasts[i]);
  const cheers = Array<string>(toasts.length - 1).fill("cheers");
  assert.equal(play("supra", ...cheers).egg, "supra");
  assert.equal(play("supra", ...cheers.slice(1)).egg, undefined);
  assert.equal(said("cheers"), en.terminal.supra.none);
});

test("night shift: every choice has a text, every scene can be reached and ended", () => {
  const scenes = en.terminal.nightshift.scenes;
  const seen = new Set<string>();
  const visit = (id: keyof typeof story) => {
    if (seen.has(id)) return;
    seen.add(id);
    assert.equal(Object.keys(scenes[id]).length - 1, story[id].length, id);
    story[id].forEach(visit);
  };
  visit("ring");
  assert.deepEqual([...seen].sort(), Object.keys(scenes).sort());
  assert.ok(repaired.every((id) => story[id].length === 0));
  assert.equal(play("nightshift", "1", "2", "1", "1", "1", "2").egg, "nightshift");
  assert.equal(play("nightshift", "3").egg, undefined);
  assert.deepEqual(nextCommands(play("nightshift").table), ["1", "2", "3"]);
  assert.match(said("1"), /not a command/);
});

test("terminal: only deleting on purpose crashes the site", () => {
  const crash = { type: "signal", name: "crash" };
  for (const input of ["rm -rf /", "sudo rm -fr /", "format c:", "del system32"]) assert.deepEqual(go(input).effect, crash, input);
  for (const input of ["rm", "rm about.txt", "rm -rf node_modules", "format"]) assert.equal(go(input).effect, undefined, input);
});

test("minesweeper: the first click is safe, flags protect, opening the rest wins", () => {
  for (let i = 0; i < 81; i++) {
    const field = openCell(newField(), i);
    assert.equal(field.cells.filter((c) => c.mine).length, mineCount);
    assert.ok(field.cells[i].open && field.cells[i].near === 0 && around(i).every((n) => field.cells[n].open));
  }
  let field = openCell(newField(), 40);
  const mine = field.cells.findIndex((c) => c.mine);
  assert.equal(openCell(flagCell(field, mine), mine).state, "playing");
  assert.equal(openCell(field, mine).state, "lost");
  field.cells.forEach((cell, i) => !cell.mine && (field = openCell(field, i)));
  assert.equal(field.state, "won");
});

test("customize mode: order, hiding and broken storage", () => {
  assert.deepEqual(moved(["a", "b", "c"], "a", 2), ["b", "c", "a"]);
  assert.deepEqual(moved(["a", "b", "c"], "c", 0), ["c", "a", "b"]);
  assert.deepEqual(merged(["c", "gone", "a"], ["a", "b", "c"]), ["c", "a", "b"]);
  const css = layoutCss({ order: { home: ["b", "a"] }, hidden: ["home/a"] });
  assert.match(css, /data-part="b"\]\{order:0\}/);
  assert.match(css, /data-part="a"\]\{display:none!important\}/);
  for (const text of [null, "", "{}", "[]", '{"order":{"a":1},"hidden":[]}']) assert.deepEqual(parseLayout(text), { order: {}, hidden: [] });
  assert.deepEqual(parseLayout('{"order":{"a":["x\\"]{}"]},"hidden":["}</style>/x"]}'), { order: {}, hidden: [] });
});
