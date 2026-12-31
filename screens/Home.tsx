import Link from "next/link";
import { GitHubIcon } from "@/components/GitHubIcon";
import { HeroName } from "@/components/HeroName";
import { MondayNote } from "@/components/MondayNote";
import { LastPush } from "@/components/Live";
import { ProjectCard } from "@/components/ProjectParts";
import { Jobs } from "@/components/Jobs";
import { byId, person, projects, stack, type ProjectId } from "@/lib/data";
import { getMessages, href, type Locale } from "@/lib/i18n";
import { countsOf } from "@/lib/saved";

const shown: { id: ProjectId; wide?: boolean }[] = [
  { id: "oxet", wide: true },
  { id: "interpkit" },
  { id: "qmax" },
  { id: "vertical" },
  { id: "isitdown" },
  { id: "winrust", wide: true },
];

export function Home({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { home, monday } = messages;
  const card = { messages, locale };

  return (
    <div data-parts="home" className="flex flex-col">
      <section data-part="hero" data-parts="hero" className="shell flex flex-col pt-12 pb-24 sm:pt-20 sm:pb-32">
        <div data-part="name">
          <HeroName name={person.name} />
        </div>
        <div data-part="lead">
          <p className="mt-8 max-w-[38rem] text-lg text-muted sm:text-xl">{home.lead}</p>
          <MondayNote text={monday.note} />
        </div>
        <div data-part="buttons" className="mt-9 flex flex-wrap gap-3">
          <Link href={href(locale, "/projects")} className="button-main">
            {home.viewProjects}
          </Link>
          <a href={person.github} className="button-quiet">
            <GitHubIcon /> GitHub
          </a>
        </div>
        <ul data-part="stack" aria-label={home.stack} className="mt-12 flex flex-wrap gap-2">
          {stack.map((name) => (
            <li key={name} className="rounded-md border border-line px-3 py-1">
              {name}
            </li>
          ))}
        </ul>
        <div data-part="latest">
          <LastPush saved={Object.fromEntries(projects.map((p) => [p.repo, countsOf(p)]))} label={home.latest} locale={locale} />
        </div>
      </section>

      <section data-part="projects" className="shell" aria-labelledby="projects">
        <h2 id="projects" className="sr-only">
          {home.projects}
        </h2>
        <div data-parts="cards" className="grid gap-x-12 gap-y-20 md:grid-cols-2">
          {shown.map(({ id, wide }) => (
            <div key={id} data-part={id} className={wide ? "md:col-span-2" : undefined}>
              <ProjectCard project={byId(id)} wide={wide} {...card} />
            </div>
          ))}
        </div>
        <Link href={href(locale, "/projects")} className="button-quiet mt-16">
          {home.allProjects}
        </Link>
      </section>

      <section data-part="experience" className="shell mt-28 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h2 className="text-3xl sm:text-4xl">{home.aboutTitle}</h2>
          <p className="mt-5 max-w-[34rem] text-muted">{home.aboutText}</p>
          <Link href={href(locale, "/about")} className="link mt-4 inline-flex min-h-11 items-center">
            {home.aboutLink}
          </Link>
        </div>
        <Jobs messages={messages} locale={locale} brief />
      </section>
    </div>
  );
}
