import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Home } from "@/screens/Home";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = (await params).locale as Locale;
  const { title, description } = getMessages(locale).meta.home;
  return pageMetadata(locale, "/", title, description);
}

export default async function Page({ params }: Props) {
  return <Home locale={(await params).locale as Locale} />;
}
