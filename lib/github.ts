import type { Project } from "./data";

const cache = new Map<string, Promise<{ stars: number; forks: number }>>();

/** Star and fork counts, read once per build. */
export function getCounts(project: Project) {
  let counts = cache.get(project.repo);
  if (!counts) {
    counts = load(project);
    cache.set(project.repo, counts);
  }
  return counts;
}

async function load({ repo, stars, forks }: Project) {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      cache: "force-cache",
      headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.json();
    return { stars: Number(data.stargazers_count), forks: Number(data.forks_count) };
  } catch {
    console.warn(`GitHub counts for ${repo} are unavailable, using the saved ones.`);
    return { stars, forks };
  }
}
