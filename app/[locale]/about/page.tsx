import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { About } from "@/screens/About";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = (await params).locale as Locale;
  const { title, description } = getMessages(locale).meta.about;
  return pageMetadata(locale, "/about", title, description);
}

export default async function Page({ params }: Props) {
  return <About locale={(await params).locale as Locale} />;
}
