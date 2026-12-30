import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Projects } from "@/screens/Projects";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = (await params).locale as Locale;
  const { title, description } = getMessages(locale).meta.projects;
  return pageMetadata(locale, "/projects", title, description);
}

export default async function Page({ params }: Props) {
  return <Projects locale={(await params).locale as Locale} />;
}
