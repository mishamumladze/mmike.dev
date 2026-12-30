import { Download, ExternalLink, GitPullRequest } from "lucide-react";
import Link from "next/link";
import { repoUrl, type Project } from "@/lib/data";
import { countsOf } from "@/lib/saved";
import { href, type Locale, type Messages } from "@/lib/i18n";
import { GitHubIcon } from "./GitHubIcon";
import { CardCounts } from "./Live";
import { Screenshot } from "./Screenshot";

const linkIcons = { visit: ExternalLink, download: Download, changes: GitPullRequest };

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2 text-sm">
      {items.map((item) => (
        <li key={item} className="rounded-md border border-line px-2.5 py-0.5 text-muted">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ProjectLinks({ project, text, buttons }: { project: Project; text: Messages["project"]; buttons?: boolean }) {
  const style = buttons ? "button-quiet" : "inline-flex min-h-11 items-center gap-2 link";
  const Icon = project.link && linkIcons[project.link.kind];
  return (
    <div className={`flex flex-wrap items-center ${buttons ? "gap-3" : "gap-x-6"}`}>
      {project.link && Icon && (
        <a href={project.link.url} className={buttons ? "button-main" : style}>
          <Icon size={18} aria-hidden="true" />
          {text[project.link.kind]}
          <span className="sr-only">{project.name}</span>
        </a>
      )}
      <a href={repoUrl(project)} className={style}>
        <GitHubIcon />
        {text.code}
        <span className="sr-only">{project.name}</span>
      </a>
    </div>
  );
}

type CardProps = { project: Project; messages: Messages; locale: Locale; wide?: boolean };

export function ProjectCard({ project, messages, locale, wide }: CardProps) {
  const copy = messages.projects[project.id];
  const shot = project.shots[0];
  const shotText = "shots" in copy ? copy.shots.a : "";
  const url = href(locale, `/projects/${project.slug}`);
  return (
    <article className={wide ? "grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]" : "flex flex-col gap-5"}>
      {shot && (
        <Link href={url} tabIndex={-1} aria-hidden="true" className="block transition-opacity hover:opacity-85">
          <Screenshot shot={shot} alt={shotText} eager={wide} sizes={wide ? "(min-width: 1024px) 46rem, 92vw" : "(min-width: 768px) 34rem, 92vw"} />
        </Link>
      )}
      <div className="flex flex-col items-start gap-3">
        <h3 className={wide ? "text-3xl sm:text-4xl" : "text-2xl"}>
          <Link href={url} className="transition-colors hover:text-accent">
            {project.name}
          </Link>
        </h3>
        <p className="max-w-[34rem] text-muted">{copy.summary}</p>
        <Tags items={project.stack} />
        <CardCounts project={project} saved={countsOf(project)} text={messages.project} locale={locale} />
        <ProjectLinks project={project} text={messages.project} />
      </div>
    </article>
  );
}
