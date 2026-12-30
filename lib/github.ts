export type Commit = { title: string; date: string; url: string };
export type Release = { version: string; date: string; url: string; downloads: number; notes: string[] };
export type Counts = { stars: number; forks: number; pushed: string };
export type Repo = Counts & { languages: [name: string, share: number][]; release: Release | null; commits: Commit[] };

const api = "https://api.github.com";
/** The biggest page GitHub allows. */
const page = "per_page=100";

type Json = any;

async function get(path: string, token?: string): Promise<Json> {
  const response = await fetch(`${api}/${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token && { Authorization: `Bearer ${token}` }) },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json();
}

const counts = (repo: Json): Counts => ({ stars: repo.stargazers_count, forks: repo.forks_count, pushed: repo.pushed_at });

/** Star and fork counts for many repos, with as few requests as possible. */
export async function fetchCounts(owner: string, repos: string[], token?: string): Promise<Record<string, Counts>> {
  const own = get(`users/${owner}/repos?${page}`, token);
  const others = repos.filter((name) => !name.startsWith(`${owner}/`)).map((name) => get(`repos/${name}`, token));
  const all: Json[] = [...(await own), ...(await Promise.all(others))];
  return Object.fromEntries(all.filter((repo) => repos.includes(repo.full_name)).map((repo) => [repo.full_name, counts(repo)]));
}

/** Everything a project page shows. `author` limits the commits to one person. */
export async function fetchRepo(name: string, author?: string, token?: string): Promise<Repo> {
  const [repo, languages, releases, commits] = await Promise.all([
    get(`repos/${name}`, token),
    get(`repos/${name}/languages`, token),
    get(`repos/${name}/releases?${page}`, token),
    get(`repos/${name}/commits?per_page=30${author ? `&author=${author}` : ""}`, token),
  ]);
  return { ...counts(repo), languages: shares(languages), release: latest(releases), commits: recent(commits) };
}

export function shares(bytes: Record<string, number>): [string, number][] {
  const total = Object.values(bytes).reduce((sum, n) => sum + n, 0);
  return Object.entries(bytes)
    .map(([name, n]): [string, number] => [name, Math.round((n / total) * 100)])
    .filter(([, share]) => share > 0)
    .slice(0, 5);
}

function latest(releases: Json[]): Release | null {
  const release = releases.find((r) => !r.draft);
  if (!release) return null;
  const downloads = releases.flatMap((r) => r.assets).reduce((sum, asset) => sum + asset.download_count, 0);
  return { version: release.tag_name, date: release.published_at, url: release.html_url, downloads, notes: notes(release.body ?? "") };
}

/** The first list in a release's Markdown, as plain text. */
export function notes(markdown: string): string[] {
  const items: string[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const item = /^[-*] (.+)/.exec(line)?.[1];
    if (item) items.push(plain(item));
    else if (items.length && line.trim()) break;
  }
  return items.slice(0, 4);
}

const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|`/g, "").trim();

/** Merges and bots say little about what changed. */
function recent(commits: Json[]): Commit[] {
  return commits
    .filter((c) => c.parents.length < 2 && c.author?.type !== "Bot")
    .slice(0, 5)
    .map((c) => ({ title: c.commit.message.split("\n")[0], date: c.commit.author.date, url: c.html_url }));
}
