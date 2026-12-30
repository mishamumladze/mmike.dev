import { notFound } from "next/navigation";
import { bySlug, projects } from "@/lib/data";
import { getMessages } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { ProjectPage } from "@/screens/ProjectPage";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();
  return pageMetadata("en", `/projects/${slug}`, project.name, getMessages("en").projects[project.id].summary);
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();
  return <ProjectPage locale={"en"} project={project} />;
}
