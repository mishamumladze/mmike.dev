import Link from "next/link";
import { FromGitHub, PageCounts } from "@/components/Live";
import { ProjectLinks, Tags } from "@/components/ProjectParts";
import { Screenshot } from "@/components/Screenshot";
import { projects, type Project } from "@/lib/data";
import { getMessages, href, type Locale } from "@/lib/i18n";
import { repoOf } from "@/lib/saved";

export function ProjectPage({ locale, project }: { locale: Locale; project: Project }) {
  const messages = getMessages(locale);
  const text = messages.project;
  const copy = messages.projects[project.id];
  const captions: Record<string, string> = "shots" in copy ? copy.shots : {};
  const [first, ...more] = project.shots.map((shot, i) => ({ shot, caption: Object.values(captions)[i] ?? "" }));
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <article className="shell pt-10 sm:pt-16">
      <h1 className="text-[clamp(2.5rem,7vw,5.5rem)] leading-none font-bold tracking-tight">{project.name}</h1>
      <p className="mt-6 max-w-[42rem] text-xl text-muted">{copy.summary}</p>
      <div className="mt-8">
        <ProjectLinks project={project} text={text} buttons />
      </div>

      {first && (
        <figure className="mt-14">
          <Screenshot shot={first.shot} alt={first.caption} sizes="(min-width: 1184px) 69rem, 92vw" eager />
        </figure>
      )}

      <div className="mt-16 grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="max-w-[42rem]">
          <h2 className="text-3xl">{text.why}</h2>
          <p className="mt-4 text-lg">{copy.why}</p>
          <h2 className="mt-14 text-3xl">{text.what}</h2>
          <ul className="mt-5 flex list-disc flex-col gap-3 pl-5 text-lg marker:text-accent">
            {Object.entries(copy.what).map(([key, item]) => (
              <li key={key}>{item}</li>
            ))}
          </ul>
          <h2 className="mt-14 text-3xl">{text.goodToKnow}</h2>
          <p className="mt-4 text-lg">{copy.note}</p>
        </div>
        <dl className="flex flex-col gap-6 lg:pt-2">
          <div>
            <dt className="text-muted">{text.role}</dt>
            <dd className="mt-1">{copy.role}</dd>
          </div>
          <div>
            <dt className="text-muted">{text.year}</dt>
            <dd className="mt-1">{project.year}</dd>
          </div>
          <div>
            <dt className="mb-2 text-muted">{text.builtWith}</dt>
            <dd>
              <Tags items={project.stack} />
            </dd>
          </div>
          <PageCounts project={project} saved={repoOf(project)} text={text} locale={locale} />
        </dl>
      </div>

      {more.length > 0 && (
        <div className="mt-20 grid gap-x-10 gap-y-12 md:grid-cols-2">
          {more.map(({ shot, caption }) => (
            <figure key={shot.file}>
              <Screenshot shot={shot} alt="" sizes="(min-width: 768px) 34rem, 92vw" />
              <figcaption className="mt-3 text-muted">{caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      <FromGitHub key={project.id} project={project} saved={repoOf(project)} text={text} locale={locale} />

      <nav aria-label={text.next} className="mt-24">
        <p className="text-muted">{text.next}</p>
        <Link href={href(locale, `/projects/${next.slug}`)} className="mt-2 inline-block text-3xl font-medium transition-colors hover:text-accent sm:text-4xl">
          {next.name}
        </Link>
      </nav>
    </article>
  );
}
