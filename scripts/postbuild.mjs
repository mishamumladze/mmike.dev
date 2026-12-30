// On Windows, Next writes some prefetch files as "__next.x/page.txt" while the browser
// asks for "__next.x.page.txt". This moves them to the name that is asked for.
import { existsSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const out = join(import.meta.dirname, "..", "out");
let moved = 0;

function flatten(from, target) {
  for (const name of readdirSync(from)) {
    const path = join(from, name);
    const next = `${target}.${name}`;
    if (statSync(path).isDirectory()) flatten(path, next);
    else if (!existsSync(next)) {
      renameSync(path, next);
      moved++;
    }
  }
}

function walk(folder) {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (!statSync(path).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      flatten(path, path);
      rmSync(path, { recursive: true });
    } else if (name !== "_next") walk(path);
  }
}

walk(out);
if (moved) console.log(`Renamed ${moved} prefetch files.`);
