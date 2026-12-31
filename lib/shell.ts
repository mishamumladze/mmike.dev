import type { EggId, Signal } from "./eggs";
import type { Messages } from "./i18n";
import { firstScene, repaired, story, type Scene } from "./nightshift.ts";
import { fill } from "./text.ts";

export type Line = { text: string; left?: string; tone?: "muted" | "accent" | "input"; href?: string };
export const programs = ["doom", "snake", "marshrutka", "win95"] as const;
export type Program = (typeof programs)[number];
export type PackageId = Program | "cowsay" | "nightshift";
export const packages: Record<PackageId, { version: string; bytes: number }> = {
  doom: { version: "1.9.0", bytes: 4559928 },
  snake: { version: "3.3.0", bytes: 4096 },
  marshrutka: { version: "37.0.0", bytes: 2048 },
  win95: { version: "4.0.950", bytes: 95000 },
  nightshift: { version: "2.0.7", bytes: 2070 },
  cowsay: { version: "1.0.0", bytes: 512 },
};
export const themes = ["amber", "green", "dos", "paper", "gold"] as const;
export type Theme = (typeof themes)[number];

export type Effect =
  | { type: "clear" | "exit" | "mail" }
  | { type: "signal"; name: Signal }
  | { type: "go"; path: string }
  | { type: "install" | "remove"; name: PackageId }
  | { type: "run"; name: Program }
  | { type: "theme"; name: Theme };
export type Result = { lines: Line[]; effect?: Effect; cwd?: string; egg?: EggId; table?: Partial<Table> };

/** What is going on in the terminal: khinkali eaten, toasts heard, the scene of the story. */
export type Table = { plate?: number; toast?: number; scene?: Scene };

export type World = {
  text: Messages["terminal"];
  eggText: Messages["eggs"]["list"];
  projects: { id: string; slug: string; name: string; summary: string }[];
  pages: Record<string, string>;
  contacts: { name: string; value: string; url?: string }[];
  skills: { group: string; items: string }[];
  rules: string[];
  commits: { project: string; title: string; date: string; url: string }[];
  /** Files by path, without a leading slash. */
  files: Record<string, string[]>;
  dependencies: Record<string, string>;
};
export type State = {
  cwd: string;
  installed: PackageId[];
  eggs: EggId[];
  history: string[];
  minutes: number;
  monday: boolean;
  theme: Theme;
  table: Table;
};

const say = (...lines: string[]): Result => ({ lines: lines.map((text) => ({ text })) });
const isPackage = (name: string): name is PackageId => Object.hasOwn(packages, name);

/** Commands that Tab can complete. Hidden ones are left out on purpose. */
const known = ["help", "projects", "open", "about", "skills", "contact", "ls", "cat", "cd", "pwd", "tree", "git", "neofetch", "pnpm", "theme", "customize", "eggs", "history", "date", "uptime", "echo", "clear", "exit"];

export function run(input: string, world: World, state: State): Result {
  const { text } = world;
  const [first, ...args] = input.trim().split(/\s+/);
  const command = first.toLowerCase();
  const rest = args.join(" ");
  const arg = rest.toLowerCase();

  switch (command) {
    case "help":
    case "?":
    case "man": {
      const { more, ...commands } = text.help;
      return { lines: [...Object.entries(commands).map(([left, about]) => ({ left, text: about })), { text: more, tone: "muted" }] };
    }
    case "projects":
    case "work":
      return { lines: world.projects.map((p) => ({ left: p.id, text: p.name, href: `/projects/${p.slug}` })) };
    case "open":
    case "start":
      return open(arg, world);
    case "about":
      return { lines: world.files["about.txt"].map((line) => ({ text: line })) };
    case "whoami":
      return say(text.whoami);
    case "skills":
      return { lines: world.skills.map(({ group, items }) => ({ left: group, text: items })) };
    case "contact":
    case "socials":
      return { lines: world.contacts.map(({ name, value, url }) => ({ left: name, text: value, href: url })) };
    case "pwd":
      return say(shown(state.cwd));
    case "ls":
    case "dir":
    case "ll":
      return list(args, world, state);
    case "tree":
      return { lines: tree(world.files, state.cwd) };
    case "cd":
      return change(rest, world, state);
    case "cat":
    case "type":
    case "less":
      return read(rest, world, state);
    case "git":
      return git(args, world);
    case "neofetch":
    case "fastfetch":
    case "systeminfo":
      return { lines: facts(world, state) };
    case "pnpm":
      return pnpm(args, world, state);
    case "npm":
    case "npx":
      return { lines: [{ text: text.pnpm.npm, tone: "accent" }], egg: "npm" };
    case "yarn":
    case "bun":
    case "winget":
    case "choco":
    case "scoop":
    case "brew":
    case "apt":
    case "apt-get":
    case "pacman":
    case "cargo": {
      const name = args.map((a) => a.toLowerCase()).find(isPackage);
      const result = name ? add(name, world, state) : say(text.pnpm.addWhat);
      return { ...result, lines: [{ text: text.pnpm.other, tone: "muted" }, ...result.lines] };
    }
    case "theme":
    case "color":
      return theme(arg, world, state);
    case "eggs": {
      const all = Object.entries(world.eggText) as [EggId, { name: string; hint: string }][];
      const lines: Line[] = all.map(([id, egg]) =>
        state.eggs.includes(id) ? { left: "[x]", text: egg.name } : { left: "[ ]", text: fill(text.eggs.hint, { hint: egg.hint }), tone: "muted" },
      );
      const done = state.eggs.length >= all.length;
      return { lines: [...lines, { text: done ? text.eggs.all : fill(text.eggs.found, { n: state.eggs.length, total: all.length }), tone: "accent" }] };
    }
    case "history":
      return state.history.length ? { lines: state.history.map((line, i) => ({ left: String(i + 1), text: line })) } : say(text.history);
    case "date":
    case "time":
      return say(new Date().toLocaleString("en-GB", { timeZone: "Asia/Tbilisi", dateStyle: "full", timeStyle: "medium" }));
    case "uptime":
      return say(fill(text.uptime, { n: state.minutes }));
    case "echo":
      return say(rest || text.echo);
    case "fortune":
      return say(world.rules[Math.floor(Math.random() * world.rules.length)]);

    case "customize":
      return { ...say(text.customize), effect: { type: "signal", name: "customize" } };
    case "dog":
    case "pet":
    case "whistle":
      return { ...say(text.whistle), effect: { type: "signal", name: "dog" } };
    case "khinkali":
      return { ...say(text.khinkali.order), table: { plate: 0 } };
    case "eat":
    case "fork":
      return eat(command === "fork" || /fork|knife/.test(arg), world, state);
    case "supra":
      return toast(0, world);
    case "cheers":
    case "gaumarjos":
    case "drink":
    case "toast":
      return state.table.toast === undefined ? say(text.supra.none) : toast(state.table.toast, world);
    case "beer":
      return say(text.supra.beer);
    case "1":
    case "2":
    case "3": {
      const next = state.table.scene && story[state.table.scene][Number(command) - 1];
      if (next) return tell(next, world);
      return say(state.table.scene ? text.nightshift.choose : fill(text.unknown, { cmd: first }));
    }
    case "monday":
      return { ...say(text.monday), effect: { type: "signal", name: "monday" }, egg: "monday" };
    case "rain":
    case "matrix":
    case "cmatrix":
      return { ...say(text.rain), effect: { type: "signal", name: "rain" }, egg: "rain" };
    case "light":
      return { ...say(text.light), effect: { type: "signal", name: "light" }, egg: "light" };
    case "iddqd":
      return { ...say(text.god), effect: { type: "signal", name: "god" }, egg: "god" };
    case "idkfa":
    case "idfa":
      return say(text.keys);
    case "hire-me":
    case "hire":
      return say(text.sudo);
    case "sudo":
      if (/^hire([ -]me)?$/.test(arg)) return { ...say(text.sudoHire), effect: { type: "mail" }, egg: "hire" };
      if (arg.includes("sandwich")) return say(text.sudoSandwich);
      if (/^(npm|npx|rm|del|format|mkfs)\b/.test(arg)) return run(rest, world, state);
      return say(text.sudo);
    case "make":
      return say(arg.includes("sandwich") ? text.sandwich : text.reboot);
    case "rm":
    case "del":
    case "format":
    case "mkfs":
      if (arg.includes("node_modules")) return say(text.nodeModules);
      if (command === "rm" ? /(^|\s)-\w*r/.test(arg) : arg) return { ...say(text.crash), effect: { type: "signal", name: "crash" }, egg: "crash" };
      return say(text.rm);
    case "taskkill":
    case "kill":
    case "killall":
      if (!arg.includes("monday")) return say(text.taskkill);
      return state.monday ? { ...say(text.mondayOver), effect: { type: "signal", name: "endMonday" } } : say(text.noMonday);
    case "taskmgr":
    case "top":
    case "htop":
    case "tasklist":
      return { lines: [{ text: text.taskkill, href: "/projects/oxet-task-manager" }] };
    case "vim":
    case "vi":
    case "nvim":
    case "nano":
    case "emacs":
      return say(text.vim);
    case "coffee":
    case "tea":
      return say(text.coffee);
    case "ping":
      return say(text.ping);
    case "ssh":
    case "telnet":
      return say(text.ssh);
    case "reboot":
    case "shutdown":
      return say(text.reboot);
    case "clear":
    case "cls":
      return { lines: [], effect: { type: "clear" } };
    case "exit":
    case "quit":
    case "logout":
      return { lines: [], effect: { type: "exit" } };
  }

  const name = command.replace(/\.exe$/, "");
  if (isPackage(name)) {
    if (!state.installed.includes(name)) return say(fill(text.pnpm.needs, { name }));
    if (name === "cowsay") return { lines: cow(rest || world.rules[0]) };
    if (name === "nightshift") return tell(firstScene, world);
    return { lines: [], effect: { type: "run", name } };
  }
  return say(fill(text.unknown, { cmd: first }));
}

/** Nobody eats khinkali with a fork. The tops stay on the plate and are counted. */
function eat(fork: boolean, { text: { khinkali } }: World, { table }: State): Result {
  if (table.plate === undefined) return say(khinkali.none);
  if (fork) return { ...say(khinkali.fork), table: { plate: 0 } };
  const n = table.plate + 1;
  if (n === 10) return { ...say(khinkali.done), table: { plate: undefined }, egg: "khinkali" };
  const special: Record<number, string> = { 1: khinkali.first, 5: khinkali.half, 9: khinkali.nine };
  return { ...say(special[n] ?? fill(khinkali.more, { n })), table: { plate: n } };
}

function toast(n: number, { text: { supra } }: World): Result {
  const toasts = Object.values(supra.toasts);
  const lines: Line[] = [{ text: toasts[n], tone: "accent" }];
  if (n === 0) lines.unshift({ text: supra.start });
  if (n < toasts.length - 1) return { lines, table: { toast: n + 1 } };
  return { lines: [...lines, { text: supra.end }], table: { toast: undefined }, egg: "supra" };
}

function tell(scene: Scene, { text: { nightshift } }: World): Result {
  const { text, ...choices }: { text: string; a?: string; b?: string; c?: string } = nightshift.scenes[scene];
  const lines: Line[] = [{ text }, ...Object.values(choices).map((choice, i) => ({ text: `${i + 1}. ${choice}`, tone: "accent" as const }))];
  if (story[scene].length) return { lines: [...lines, { text: nightshift.choose, tone: "muted" }], table: { scene } };
  return { lines: [...lines, { text: nightshift.end, tone: "muted" }], table: { scene: undefined }, egg: repaired.includes(scene) ? "nightshift" : undefined };
}

/** Buttons for what can be typed next, so phones don't need the keyboard. */
export function nextCommands({ scene, plate, toast }: Table): string[] {
  if (scene) return story[scene].map((_, i) => String(i + 1));
  return [...(plate === undefined ? [] : ["eat"]), ...(toast === undefined ? [] : ["cheers"])];
}

function open(arg: string, { text, projects, pages }: World): Result {
  const name = arg.replace(/\.(txt|exe)$/, "").replace(/^projects\//, "");
  const project = projects.find((p) => [p.id, p.slug, p.name].some((n) => n.toLowerCase() === name));
  if (project) return { ...say(fill(text.opening, { name: project.name })), effect: { type: "go", path: `/projects/${project.slug}` } };
  if (Object.hasOwn(pages, name)) return { ...say(fill(text.opening, { name })), effect: { type: "go", path: pages[name] } };
  return say(text.openWhat);
}

const shown = (path: string) => (path ? `~/${path}` : "~");

/** Turns what was typed into a path below the home folder, or null when it leaves it. */
export function resolve(cwd: string, typed: string): string | null {
  const clean = typed.replaceAll("\\", "/");
  if (clean.startsWith("/")) return null;
  const parts = clean.startsWith("~") ? [] : cwd.split("/").filter(Boolean);
  for (const part of clean.replace(/^~/, "").split("/")) {
    if (part === "..") {
      if (!parts.length) return null;
      parts.pop();
    } else if (part && part !== ".") parts.push(part);
  }
  return parts.join("/");
}

const isFolder = (files: World["files"], path: string) => path === "" || Object.keys(files).some((file) => file.startsWith(`${path}/`));

/** Names directly inside a folder. Folders end with a slash. */
export function entries(files: World["files"], folder: string): string[] {
  const start = folder && `${folder}/`;
  const names = Object.keys(files)
    .filter((file) => file.startsWith(start))
    .map((file) => file.slice(start.length))
    .map((file) => (file.includes("/") ? file.slice(0, file.indexOf("/") + 1) : file));
  return [...new Set(names)].sort();
}

function list(args: string[], { text, files }: World, { cwd }: State): Result {
  const all = args.some((a) => /^-\w*a/.test(a));
  const typed = args.find((a) => !a.startsWith("-")) ?? "";
  const path = resolve(cwd, typed);
  if (path === null) return say(text.outside);
  if (path in files) return say(typed);
  if (!isFolder(files, path)) return say(fill(text.noFolder, { name: typed }));
  return {
    lines: entries(files, path)
      .filter((name) => all || !name.startsWith("."))
      .map((name) => ({ text: name, tone: name.endsWith("/") ? ("accent" as const) : undefined })),
  };
}

function tree(files: World["files"], cwd: string, indent = ""): Line[] {
  const names = entries(files, cwd).filter((name) => !name.startsWith("."));
  return names.flatMap((name, i) => {
    const last = i === names.length - 1;
    const line: Line = { text: `${indent}${last ? "└─ " : "├─ "}${name}` };
    if (!name.endsWith("/")) return [line];
    return [line, ...tree(files, [cwd, name.slice(0, -1)].filter(Boolean).join("/"), `${indent}${last ? "   " : "│  "}`)];
  });
}

function change(typed: string, { text, files }: World, { cwd }: State): Result {
  const path = resolve(cwd, typed || "~");
  if (path === null) return say(text.outside);
  if (path in files) return say(fill(text.isFile, { name: typed }));
  if (!isFolder(files, path)) return say(fill(text.noFolder, { name: typed }));
  return { lines: [], cwd: path };
}

function read(typed: string, { text, files }: World, { cwd }: State): Result {
  if (!typed) return say(text.catWhat);
  const path = resolve(cwd, typed);
  if (path === null) return say(text.outside);
  if (path in files) return { lines: files[path].map((line) => ({ text: line, href: /^https?:\S+$/.test(line) ? line : undefined })) };
  return say(fill(isFolder(files, path) ? text.isFolder : text.noFile, { name: typed }));
}

function git([action, name]: string[], { text, commits, projects }: World): Result {
  if (action === "blame") return say(text.blame);
  if (action === "push") return say(text.push);
  if (action !== "log") return say(text.gitUsage);
  const project = name && projects.find((p) => p.id.toLowerCase() === name.toLowerCase());
  const chosen = commits.filter((c) => !project || c.project === project.name).slice(0, 10);
  return { lines: chosen.map((c) => ({ left: c.date.slice(0, 10), text: `${c.project}: ${c.title}`, href: c.url })) };
}

const logo = ["##   ##", "### ###", "#######", "## # ##", "##   ##", "##   ##"];

function facts({ dependencies, projects }: World, state: State): Line[] {
  const version = (name: string) => dependencies[name]?.replace(/[^\d.]/g, "");
  const info = [
    "guest@mmike.dev",
    `OS: Next.js ${version("next")}`,
    `Kernel: React ${version("react")}`,
    "Host: Cloudflare Workers",
    `Packages: ${Object.keys(dependencies).length + state.installed.length} (pnpm)`,
    `Projects: ${projects.length}`,
    `Theme: ${state.theme}`,
    "Location: Tbilisi, UTC+4",
  ];
  return info.map((text, i) => ({ text: `${(logo[i] ?? "").padEnd(9)}${text}`, tone: i === 0 ? "accent" : undefined }));
}

function pnpm([action = "", ...names]: string[], world: World, state: State): Result {
  const { text } = world;
  const wanted = names.filter((n) => !n.startsWith("-")).map((n) => n.toLowerCase().replace(/@.*$/, ""))[0];
  switch (action.toLowerCase()) {
    case "search":
    case "s":
      return {
        lines: [{ text: text.pnpm.available, tone: "muted" }, ...Object.keys(packages).map((id) => ({ left: id, text: text.packages[id as PackageId] }))],
      };
    case "add":
    case "install":
    case "i":
    case "dlx":
      if (!wanted) return say(text.pnpm.addWhat);
      if (!isPackage(wanted)) return say(fill(text.pnpm.unknown, { name: wanted }));
      return add(wanted, world, state);
    case "remove":
    case "rm":
    case "uninstall":
      if (!wanted || !isPackage(wanted) || !state.installed.includes(wanted)) return say(fill(text.pnpm.missing, { name: wanted ?? "?" }));
      return { ...say(fill(text.pnpm.removed, { name: wanted })), effect: { type: "remove", name: wanted } };
    case "list":
    case "ls": {
      const lines: Line[] = [{ text: text.pnpm.site, tone: "muted" }];
      for (const [name, version] of Object.entries(world.dependencies)) lines.push({ text: `${name} ${version.replace(/^[~^]/, "")}` });
      if (state.installed.length) {
        lines.push({ text: text.pnpm.yours, tone: "muted" });
        for (const name of state.installed) lines.push({ text: `${name} ${packages[name].version}` });
      }
      return { lines };
    }
    case "run":
    case "start":
    case "exec":
      if (wanted && isPackage(wanted)) return run(wanted, world, state);
  }
  return say(text.pnpm.usage);
}

function add(name: PackageId, { text }: World, { installed }: State): Result {
  if (installed.includes(name)) return say(fill(text.pnpm.already, { name }));
  return { lines: [], effect: { type: "install", name } };
}

function theme(arg: string, { text, eggText }: World, { eggs }: State): Result {
  const name = themes.find((t) => t === arg);
  if (!name) return say(fill(text.theme.list, { names: themes.join(", ") }));
  if (name === "gold" && eggs.length < Object.keys(eggText).length) return say(text.theme.locked);
  return { ...say(fill(text.theme.set, { name })), effect: { type: "theme", name } };
}

export function cow(words: string): Line[] {
  const rows: string[] = [""];
  for (const word of words.split(/\s+/)) {
    if (rows.at(-1) && `${rows.at(-1)} ${word}`.length > 32) rows.push(word.slice(0, 32));
    else rows[rows.length - 1] = `${rows.at(-1)} ${word}`.trim().slice(0, 32);
  }
  const width = Math.max(...rows.map((r) => r.length));
  return [
    ` ${"_".repeat(width + 2)}`,
    ...rows.map((r) => `| ${r.padEnd(width)} |`),
    ` ${"-".repeat(width + 2)}`,
    "    \\   ^__^",
    "     \\  (oo)\\_______",
    "        (__)\\       )\\/\\",
    "            ||----w |",
    "            ||     ||",
  ].map((text) => ({ text }));
}

/** What Tab does: the completed input, plus the choices when there is more than one. */
export function complete(input: string, world: World, state: State): { input: string; options: string[] } {
  const words = input.trimStart().split(/\s+/);
  const last = words.at(-1)!;
  const command = words[0].toLowerCase();
  let choices: string[];
  if (words.length === 1) choices = [...known, ...state.installed];
  else if (["cat", "cd", "ls", "type", "less"].includes(command)) {
    const folder = last.includes("/") ? last.slice(0, last.lastIndexOf("/") + 1) : "";
    const path = resolve(state.cwd, folder);
    choices = path === null ? [] : entries(world.files, path).filter((n) => last.slice(folder.length).startsWith(".") || !n.startsWith(".")).map((n) => folder + n);
    if (command === "cd") choices = choices.filter((n) => n.endsWith("/"));
  } else if (command === "open") choices = [...world.projects.map((p) => p.id), ...Object.keys(world.pages)];
  else if (command === "theme") choices = [...themes];
  else if (command === "git") choices = words.length === 2 ? ["log"] : world.projects.map((p) => p.id);
  else if (command === "pnpm") choices = words.length === 2 ? ["add", "list", "remove", "search"] : words[1] === "remove" ? state.installed : Object.keys(packages);
  else choices = [];

  const options = choices.filter((c) => c.toLowerCase().startsWith(last.toLowerCase()));
  if (!options.length) return { input, options: [] };
  let common = options[0];
  for (const option of options) while (!option.toLowerCase().startsWith(common.toLowerCase())) common = common.slice(0, -1);
  const done = options.length === 1 && !common.endsWith("/") ? `${common} ` : common;
  return { input: input.slice(0, input.length - last.length) + done, options: options.length > 1 ? options : [] };
}
