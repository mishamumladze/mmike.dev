import type { Project } from "./data";
import json from "./github.json";
import type { Counts, Repo } from "./github";

/** GitHub data saved by scripts/github.mjs during the last build. */
const saved = json as unknown as Record<string, Repo>;

export const repoOf = (project: Project): Repo => saved[project.repo];

export function countsOf(project: Project): Counts {
  const { stars, forks, pushed } = saved[project.repo];
  return { stars, forks, pushed };
}
