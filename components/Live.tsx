"use client";

import { Download, GitFork, Star } from "lucide-react";
import Link from "next/link";
import { person, projects, repoUrl, type Project } from "@/lib/data";
import { fetchCounts, fetchRepo, type Counts, type Repo } from "@/lib/github";
import { href, type Locale, type Messages } from "@/lib/i18n";
import { fill } from "@/lib/text";
import { useLive } from "./useLive";
import { When } from "./When";

type Text = Messages["project"];
const loadCounts = () => fetchCounts(person.user, projects.map((p) => p.repo));

const useRepo = (project: Project, saved: Repo) =>
  useLive(project.repo, saved, async () => {
    const repo = await fetchRepo(project.repo, project.author);
    return project.hideCommits ? { ...repo, commits: [] } : repo;
  });

function Numbers({ stars, forks, text, locale }: Counts & { text: Text; locale: Locale }) {
  const items = [
    { label: text.stars, value: stars, Icon: Star },
    { label: text.forks, value: forks, Icon: GitFork },
  ].filter((item) => item.value > 0);
  if (!items.length) return null;
  return (
    <ul className="flex gap-4 text-sm text-muted">
      {items.map(({ label, value, Icon }) => (
        <li key={label} title={label} className="flex items-center gap-1.5">
          <Icon size={16} aria-hidden="true" />
          <span className="sr-only">{label}</span>
          {new Intl.NumberFormat(locale).format(value)}
        </li>
      ))}
    </ul>
  );
}

/** For cards. One small request covers all of them. */
export function CardCounts({ project, saved, text, locale }: { project: Project; saved: Counts; text: Text; locale: Locale }) {
  const counts = useLive<Record<string, Counts>>("counts", {}, loadCounts)[project.repo] ?? saved;
  return <Numbers {...counts} text={text} locale={locale} />;
}

export function PageCounts({ project, saved, text, locale }: { project: Project; saved: Repo; text: Text; locale: Locale }) {
  return <Numbers {...useRepo(project, saved)} text={text} locale={locale} />;
}

/** "Last worked on", from whichever of my repos was pushed to most recently. */
export function LastPush({ saved, label, locale }: { saved: Record<string, Counts>; label: string; locale: Locale }) {
  const counts = { ...saved, ...useLive<Record<string, Counts>>("counts", {}, loadCounts) };
  const mine = projects.filter((p) => !p.author);
  const latest = mine.reduce((a, b) => (counts[b.repo].pushed > counts[a.repo].pushed ? b : a));
  return (
    <p className="mt-8 text-muted">
      {label}{" "}
      <Link href={href(locale, `/projects/${latest.slug}`)} className="link text-text">
        {latest.name}
      </Link>
      , <When date={counts[latest.repo].pushed} locale={locale} />
    </p>
  );
}

/** Release, commits and languages, refreshed from GitHub on every visit. */
export function FromGitHub({ project, saved, text, locale }: { project: Project; saved: Repo; text: Text; locale: Locale }) {
  const { release, commits, languages } = useRepo(project, saved);

  return (
    <section aria-labelledby="live" className="mt-24 rounded-lg bg-raised p-6 sm:p-9">
      <h2 id="live" className="text-3xl">
        {text.live}
      </h2>
      <div className={`mt-8 grid gap-x-14 gap-y-10 ${release && commits.length ? "lg:grid-cols-2" : ""}`}>
        {release && (
          <div>
            <h3 className="text-muted">{text.release}</h3>
            <p className="mt-1 text-xl">
              <a href={release.url} className="link">
                {release.version}
              </a>
              , <When date={release.date} locale={locale} />
            </p>
            {release.downloads > 0 && (
              <p className="mt-2 flex items-center gap-2 text-sm text-muted">
                <Download size={16} aria-hidden="true" />
                {fill(text.downloads, { n: new Intl.NumberFormat(locale).format(release.downloads) })}
              </p>
            )}
            {release.notes.length > 0 && (
              <>
                <h4 className="mt-6 text-muted">{text.notes}</h4>
                <ul lang="en" className="mt-2 flex list-disc flex-col gap-2 pl-5 marker:text-accent">
                  {release.notes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
        {commits.length > 0 && (
          <div>
            <h3 className="text-muted">{project.author ? text.myCommits : text.commits}</h3>
            <ol lang="en" className="mt-2 flex flex-col gap-3">
              {commits.map((commit) => (
                <li key={commit.url}>
                  <a href={commit.url} className="link">
                    {commit.title}
                  </a>
                  <span className="block text-sm text-muted" lang={locale}>
                    <When date={commit.date} locale={locale} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
      {languages.length > 0 && !project.author && (
        <div className="mt-10">
          <h3 className="text-muted">{text.languages}</h3>
          <div aria-hidden="true" className="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full">
            {languages.map(([name, share], i) => (
              <span key={name} className="bg-accent" style={{ flexGrow: share, opacity: 1 - i * 0.2 }} />
            ))}
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {languages.map(([name, share]) => (
              <li key={name}>
                {name} <span className="text-muted">{share}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <a href={`${repoUrl(project)}`} className="link mt-8 inline-flex min-h-11 items-center">
        {text.more}
      </a>
    </section>
  );
}
