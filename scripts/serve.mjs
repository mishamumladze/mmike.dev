// Serves out/ like Cloudflare does: clean URLs, 404 page and the headers from _headers.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const out = join(import.meta.dirname, "..", "out");
const port = Number(process.argv[2] ?? 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain; charset=utf-8", ".json": "application/json", ".xml": "application/xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".wasm": "application/wasm" };

const rules = [];
for (const line of readFileSync(join(out, "_headers"), "utf8").split("\n")) {
  if (line.startsWith("/")) rules.push({ prefix: line.trim().replace("*", ""), headers: [] });
  else if (line.trim()) rules.at(-1).headers.push([line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()]);
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  const base = join(out, normalize(path));
  const found = [base, `${base}.html`, join(base, "index.html")].find(isFile);
  const file = found ?? join(out, "404.html");
  for (const { prefix, headers } of rules) if (path.startsWith(prefix)) for (const [name, value] of headers) response.setHeader(name, value);
  response.writeHead(found ? 200 : 404, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
