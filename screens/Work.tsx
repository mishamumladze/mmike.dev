import { ProjectCard } from "@/components/ProjectParts";
import { projects, smallProjects } from "@/lib/data";
import { getMessages, type Locale } from "@/lib/i18n";

export function Work({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { work } = messages;

  return (
    <div className="shell pt-10 sm:pt-16">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{work.title}</h1>
      <p className="mt-5 max-w-[36rem] text-lg text-muted">{work.lead}</p>
      <ul className="mt-16 flex flex-col gap-24">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} messages={messages} locale={locale} wide={project.shots.length > 0} />
          </li>
        ))}
      </ul>

      <h2 className="mt-28 text-3xl">{work.smaller}</h2>
      <ul className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-3">
        {smallProjects.map(({ id, name, url, stack }) => (
          <li key={id}>
            <h3 className="text-xl">
              <a href={url} className="link">
                {name}
              </a>
            </h3>
            <p className="mt-2 text-muted">{work.small[id]}</p>
            <p className="mt-2 text-sm text-muted">{stack}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
