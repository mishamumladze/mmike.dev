// Saves what GitHub knows about every project, so pages have data before (and without) a live request.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { projects } from "../lib/data.ts";
import { fetchRepo } from "../lib/github.ts";

const file = join(import.meta.dirname, "..", "lib", "github.json");
const saved = JSON.parse(readFileSync(file, "utf8"));

function token() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return undefined; // Works without one too, up to 60 requests an hour.
  }
}

const auth = token();
for (const { repo, author, hideCommits } of projects) {
  try {
    const data = await fetchRepo(repo, author, auth);
    saved[repo] = hideCommits ? { ...data, commits: [] } : data;
  } catch (error) {
    if (!saved[repo]) throw error;
    console.warn(`${error.message}. Keeping the saved data for ${repo}.`);
  }
}
writeFileSync(file, `${JSON.stringify(saved, null, 2)}\n`);
console.log(`GitHub data saved for ${projects.length} projects.`);
