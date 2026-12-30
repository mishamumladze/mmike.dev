import Link from "next/link";
import { GitHubIcon } from "@/components/GitHubIcon";
import { HeroName } from "@/components/HeroName";
import { MondayNote } from "@/components/MondayNote";
import { LastPush } from "@/components/Live";
import { ProjectCard } from "@/components/ProjectParts";
import { Jobs } from "@/components/Jobs";
import { byId, person, projects, stack } from "@/lib/data";
import { getMessages, href, type Locale } from "@/lib/i18n";
import { countsOf } from "@/lib/saved";

export function Home({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { home, monday } = messages;
  const card = { messages, locale };

  return (
    <>
      <section className="shell pt-12 pb-24 sm:pt-20 sm:pb-32">
        <HeroName name={person.name} />
        <p className="mt-8 max-w-[38rem] text-lg text-muted sm:text-xl">{home.lead}</p>
        <MondayNote text={monday.note} />
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href={href(locale, "/projects")} className="button-main">
            {home.viewProjects}
          </Link>
          <a href={person.github} className="button-quiet">
            <GitHubIcon /> GitHub
          </a>
        </div>
        <ul aria-label={home.stack} className="mt-12 flex flex-wrap gap-2">
          {stack.map((name) => (
            <li key={name} className="rounded-md border border-line px-3 py-1">
              {name}
            </li>
          ))}
        </ul>
        <LastPush saved={Object.fromEntries(projects.map((p) => [p.repo, countsOf(p)]))} label={home.latest} locale={locale} />
      </section>

      <section className="shell" aria-labelledby="projects">
        <h2 id="projects" className="sr-only">
          {home.projects}
        </h2>
        <ProjectCard project={byId("oxet")} wide {...card} />
        <div className="mt-24 grid gap-x-12 gap-y-20 md:grid-cols-2">
          <ProjectCard project={byId("interpkit")} {...card} />
          <ProjectCard project={byId("qmax")} {...card} />
          <ProjectCard project={byId("vertical")} {...card} />
          <ProjectCard project={byId("isitdown")} {...card} />
        </div>
        <div className="mt-24">
          <ProjectCard project={byId("winrust")} wide {...card} />
        </div>
        <Link href={href(locale, "/projects")} className="button-quiet mt-16">
          {home.allProjects}
        </Link>
      </section>

      <section className="shell mt-28 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h2 className="text-3xl sm:text-4xl">{home.aboutTitle}</h2>
          <p className="mt-5 max-w-[34rem] text-muted">{home.aboutText}</p>
          <Link href={href(locale, "/about")} className="link mt-4 inline-flex min-h-11 items-center">
            {home.aboutLink}
          </Link>
        </div>
        <Jobs messages={messages} brief />
      </section>
    </>
  );
}
