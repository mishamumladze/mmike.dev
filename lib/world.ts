import pkg from "@/package.json";
import { contacts, person, projects, repoUrl, skills } from "./data";
import { getMessages, type Locale } from "./i18n";
import { repoOf } from "./saved";
import type { World } from "./shell";

/** Everything the terminal knows, in the visitor's language. */
export function makeWorld(locale: Locale): World {
  const messages = getMessages(locale);
  const { terminal: text, about } = messages;
  const groups = skills.map((s) => ({ group: about.groups[s.group], items: s.items.map((i) => i.name).join(", ") }));

  const files: World["files"] = {
    "about.txt": [about.lead, about.p1, about.p2, `GitHub bio: ${person.bio}`],
    "contact.txt": contacts.map((c) => `${c.name}: ${c.value}`),
    "skills.txt": groups.map((g) => `${g.group}: ${g.items}`),
    ".secrets/todo.txt": [text.secrets.todo],
    ".secrets/monday.log": [text.secrets.monday],
    ".secrets/passwords.txt": [text.secrets.passwords],
  };
  for (const project of projects) {
    const copy = messages.projects[project.id];
    files[`projects/${project.id}.txt`] = [project.name, copy.summary, copy.why, ...Object.values(copy.what).map((item) => `- ${item}`), copy.note, repoUrl(project)];
  }

  return {
    text,
    eggText: messages.eggs.list,
    projects: projects.map(({ id, slug, name }) => ({ id, slug, name, summary: messages.projects[id].summary })),
    pages: { home: "/", projects: "/projects", about: "/about", contact: "/contact" },
    contacts: contacts.map(({ name, value, url }) => ({ name, value, url })),
    skills: groups,
    rules: Object.values(about.rules),
    commits: projects.flatMap((p) => repoOf(p).commits.map((c) => ({ project: p.name, ...c }))).sort((a, b) => b.date.localeCompare(a.date)),
    files,
    dependencies: { ...pkg.dependencies, ...pkg.devDependencies },
  };
}
