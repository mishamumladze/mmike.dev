import type { Messages } from "./i18n";
import { fill } from "./text.ts";

export type Effect = "rain" | "monday" | "light" | "clear" | "exit" | "mail" | { open: string };
export type Result = { lines: string[]; effect?: Effect };
export type Context = {
  text: Messages["terminal"];
  projects: { id: string; name: string; slug: string }[];
  skills: string[];
  contact: string[];
};

/** Everything the hidden terminal understands. */
export function run(input: string, { text, projects, skills, contact }: Context): Result {
  const [command, ...rest] = input.trim().toLowerCase().split(/\s+/);
  const args = rest.join(" ");

  switch (command) {
    case "help": {
      const { more, ...commands } = text.help;
      const lines = Object.entries(commands).map(([name, about]) => `${name.padEnd(9)} ${about}`);
      return { lines: [...lines, more] };
    }
    case "whoami":
      return { lines: [text.whoami] };
    case "work":
      return { lines: projects.map((p) => `${p.id.padEnd(10)} ${p.name}`) };
    case "open":
    case "start": {
      const project = projects.find((p) => p.id === args || p.slug === args || p.name.toLowerCase() === args);
      if (!project) return { lines: [text.openWhat] };
      return { lines: [fill(text.opening, { name: project.name })], effect: { open: project.slug } };
    }
    case "skills":
      return { lines: skills };
    case "contact":
      return { lines: contact };
    case "monday":
      return { lines: [text.monday], effect: "monday" };
    case "rain":
    case "matrix":
      return { lines: [text.rain], effect: "rain" };
    case "light":
      return { lines: [text.light], effect: "light" };
    case "sudo":
      return args === "hire-me" || args === "hire me"
        ? { lines: [text.sudoHire], effect: "mail" }
        : { lines: [text.sudo] };
    case "rm":
    case "del":
    case "format":
      return { lines: [text.rm] };
    case "taskkill":
    case "kill":
    case "taskmgr":
      return { lines: [text.taskkill] };
    case "ls":
    case "dir":
      return { lines: [text.ls] };
    case "clear":
    case "cls":
      return { lines: [], effect: "clear" };
    case "exit":
    case "quit":
      return { lines: [], effect: "exit" };
    default:
      return { lines: [fill(text.unknown, { cmd: command })] };
  }
}
