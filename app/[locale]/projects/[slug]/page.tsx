import { notFound } from "next/navigation";
import { bySlug, projects } from "@/lib/data";
import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { ProjectPage } from "@/screens/ProjectPage";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();
  return pageMetadata(locale as Locale, `/projects/${slug}`, project.name, getMessages(locale as Locale).projects[project.id].summary);
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const project = bySlug(slug);
  if (!project) notFound();
  return <ProjectPage locale={locale as Locale} project={project} />;
}
