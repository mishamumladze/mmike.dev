import type { Messages } from "./i18n";

export const person = {
  name: "Misha Mumladze",
  site: "https://mmike.dev",
  email: "misha.mumladze2007@gmail.com",
  phone: "+995 595 505 402",
  github: "https://github.com/mishamumladze",
  oxet: "https://github.com/Oxet-Team",
  bio: "I hate monday's",
};

export const stack = ["Rust", "TypeScript", "React", "Next.js", "Vue", "Tauri", "PHP"];

export type ProjectId = keyof Messages["projects"];
export type Shot = { file: string; width: number; height: number };
export type Project = {
  id: ProjectId;
  slug: string;
  name: string;
  year: number;
  stack: string[];
  repo: string;
  /** Used when GitHub can't be reached during a build. */
  stars: number;
  forks: number;
  link?: { kind: "visit" | "download" | "changes"; url: string };
  shots: Shot[];
};

const gh = "https://github.com/";

export const projects: Project[] = [
  {
    id: "oxet",
    slug: "oxet-task-manager",
    name: "Oxet Task Manager",
    year: 2026,
    stack: ["Rust", "GPUI", "Windows API"],
    repo: "Oxet-Team/oxet-task-manager",
    stars: 4,
    forks: 0,
    link: { kind: "download", url: `${gh}Oxet-Team/oxet-task-manager/releases` },
    shots: [
      { file: "oxet-processes", width: 1304, height: 761 },
      { file: "oxet-customize", width: 1304, height: 761 },
      { file: "oxet-performance", width: 1304, height: 761 },
    ],
  },
  {
    id: "interpkit",
    slug: "interpkit",
    name: "InterpKit",
    year: 2026,
    stack: ["Tauri", "Rust", "Preact", "TypeScript", "Tailwind CSS"],
    repo: "mishamumladze/InterpKit",
    stars: 1,
    forks: 0,
    link: { kind: "download", url: `${gh}mishamumladze/InterpKit/releases/latest` },
    shots: [
      { file: "interpkit-scripts", width: 1000, height: 700 },
      { file: "interpkit-script", width: 1000, height: 700 },
      { file: "interpkit-captions", width: 1000, height: 700 },
    ],
  },
  {
    id: "qmax",
    slug: "qmax-realty",
    name: "QMAX Realty",
    year: 2026,
    stack: ["Next.js", "React", "TypeScript", "SQLite", "MapLibre"],
    repo: "mishamumladze/qmax-realty-nextjs",
    stars: 0,
    forks: 0,
    link: { kind: "visit", url: "https://qmax-realty.vercel.app" },
    shots: [{ file: "qmax-home", width: 960, height: 560 }],
  },
  {
    id: "vertical",
    slug: "vertical-technology",
    name: "Vertical Technology",
    year: 2026,
    stack: ["Nuxt", "Vue", "TypeScript", "Tailwind CSS"],
    repo: "mishamumladze/verticaltech",
    stars: 0,
    forks: 0,
    link: { kind: "visit", url: "https://verticaltech.vercel.app" },
    shots: [{ file: "vertical-home", width: 960, height: 560 }],
  },
  {
    id: "isitdown",
    slug: "isitdowndev",
    name: "isitdowndev",
    year: 2026,
    stack: ["Next.js", "TypeScript", "Prisma", "SQLite"],
    repo: "mishamumladze/isitdowndev",
    stars: 0,
    forks: 0,
    shots: [],
  },
  {
    id: "winrust",
    slug: "winrust",
    name: "WinRust",
    year: 2026,
    stack: ["Markdown", "SVG", "Mermaid"],
    repo: "HuhDept/WinRust",
    stars: 20817,
    forks: 1271,
    link: { kind: "changes", url: `${gh}HuhDept/WinRust/pulls?q=is%3Apr+author%3Amishamumladze` },
    shots: [],
  },
];

export const smallProjects: { id: keyof Messages["work"]["small"]; name: string; url: string; stack: string }[] = [
  { id: "winrustWeb", name: "winrust.dev", url: `${gh}mishamumladze/winrust-web`, stack: "HTML, CSS, Cloudflare Workers" },
  { id: "mmike", name: "mmike", url: `${gh}mishamumladze/mmike`, stack: "Nuxt, GSAP" },
  { id: "qmaxPhp", name: "qmax-realty", url: `${gh}mishamumladze/qmax-realty`, stack: "PHP" },
];

export const jobs: { id: keyof Messages["about"]["jobs"]; place?: string; from: number; to?: number }[] = [
  { id: "clearsource", place: "ClearSource Translations", from: 2026 },
  { id: "repair", from: 2025, to: 2026 },
  { id: "funtravel", place: "FunTravelGeorgia", from: 2019, to: 2025 },
];

export const events: { id: keyof Messages["about"]["events"]; date: string }[] = [
  { id: "oxet", date: "2026-12" },
  { id: "interpkit", date: "2026-11" },
  { id: "vertical", date: "2026-09" },
  { id: "qmax", date: "2026-08" },
  { id: "github", date: "2023-07" },
];

type Skill = { name: string; projects?: ProjectId[]; job?: string };
export const skills: { group: keyof Messages["about"]["groups"]; items: Skill[] }[] = [
  {
    group: "desktop",
    items: [
      { name: "Rust", projects: ["oxet", "interpkit"] },
      { name: "GPUI", projects: ["oxet"] },
      { name: "Tauri", projects: ["interpkit"] },
      { name: "Windows API", projects: ["oxet", "interpkit"] },
    ],
  },
  {
    group: "frontend",
    items: [
      { name: "TypeScript", projects: ["interpkit", "qmax", "isitdown"] },
      { name: "React, Next.js", projects: ["qmax", "isitdown"] },
      { name: "Vue, Nuxt", projects: ["vertical"] },
      { name: "Preact", projects: ["interpkit"] },
      { name: "Tailwind CSS, Sass", projects: ["qmax", "interpkit"] },
    ],
  },
  {
    group: "backend",
    items: [
      { name: "PHP", job: "FunTravelGeorgia" },
      { name: "SQLite, Prisma", projects: ["qmax", "isitdown"] },
      { name: "Linux, Windows domains", job: "FunTravelGeorgia" },
    ],
  },
  {
    group: "tools",
    items: [
      { name: "Git, GitHub Actions", projects: ["oxet"] },
      { name: "Cloudflare Workers", job: "winrust.dev" },
      { name: "Vitest, Playwright", projects: ["qmax"] },
      { name: "DeepL API", projects: ["qmax", "vertical"] },
    ],
  },
];

export const repoUrl = (project: Project) => gh + project.repo;
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const byId = (id: ProjectId) => projects.find((p) => p.id === id)!;
