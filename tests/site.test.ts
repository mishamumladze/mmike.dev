import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { run, type Context } from "../lib/commands.ts";
import { daysUntilMonday } from "../lib/tbilisi.ts";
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

test("terminal commands", () => {
  const context: Context = { text: en.terminal, projects: [{ id: "oxet", name: "Oxet Task Manager", slug: "oxet-task-manager" }], skills: ["x"], contact: ["y"] };
  assert.deepEqual(run("open oxet", context).effect, { open: "oxet-task-manager" });
  assert.deepEqual(run("open Oxet Task Manager", context).effect, { open: "oxet-task-manager" });
  assert.equal(run("open", context).effect, undefined);
  assert.equal(run("sudo hire-me", context).effect, "mail");
  assert.equal(run("sudo reboot", context).effect, undefined);
  assert.equal(run("exit", context).effect, "exit");
  assert.match(run("nonsense", context).lines[0], /nonsense/);
});
