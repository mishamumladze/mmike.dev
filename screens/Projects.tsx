import { ProjectCard } from "@/components/ProjectParts";
import { projects } from "@/lib/data";
import { getMessages, type Locale } from "@/lib/i18n";

export function Projects({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { projectList } = messages;
  const card = { messages, locale };

  return (
    <div className="shell pt-10 sm:pt-16">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{projectList.title}</h1>
      <p className="mt-5 max-w-[36rem] text-lg text-muted">{projectList.lead}</p>
      <ul data-parts="list" className="mt-16 flex flex-col gap-24">
        {projects
          .filter((p) => !p.small)
          .map((project) => (
            <li key={project.id} data-part={project.id}>
              <ProjectCard project={project} wide {...card} />
            </li>
          ))}
      </ul>

      <h2 className="mt-32 text-3xl sm:text-4xl">{projectList.smaller}</h2>
      <ul data-parts="smaller" className="mt-12 grid gap-x-12 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
        {projects
          .filter((p) => p.small)
          .map((project) => (
            <li key={project.id} data-part={project.id}>
              <ProjectCard project={project} {...card} />
            </li>
          ))}
      </ul>
    </div>
  );
}
