// Checks the exported site: every internal link, image and script has to exist.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const out = join(import.meta.dirname, "..", "out");
const pages = readdirSync(out, { recursive: true }).filter((file) => file.endsWith(".html"));
const problems = new Set();

function exists(url) {
  const path = decodeURI(url.split(/[?#]/)[0]);
  if (path === "/") return existsSync(join(out, "index.html"));
  return /\.\w+$/.test(path) ? existsSync(join(out, path)) : existsSync(join(out, `${path}.html`));
}

for (const page of pages) {
  const html = readFileSync(join(out, page), "utf8");
  const urls = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1].replaceAll("&amp;", "&"));
  for (const [, set] of html.matchAll(/srcSet="([^"]*)"/gi)) urls.push(...set.split(",").map((part) => part.trim().split(" ")[0]));
  for (const url of urls) if (!exists(url)) problems.add(`${page}: ${url}`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.add(`${page}: no title`);
  if ((html.match(/<h1/g) ?? []).length !== 1 && page !== "_not-found.html") problems.add(`${page}: needs exactly one h1`);
}
for (const file of ["og.png", "_headers", "sitemap.xml", "robots.txt", "404.html"]) if (!existsSync(join(out, file))) problems.add(`missing ${file}`);

if (problems.size) {
  console.error([...problems].join("\n"));
  process.exit(1);
}
console.log(`${pages.length} pages checked, no broken links.`);
