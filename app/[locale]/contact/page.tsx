import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Contact } from "@/screens/Contact";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = (await params).locale as Locale;
  const { title, description } = getMessages(locale).meta.contact;
  return pageMetadata(locale, "/contact", title, description);
}

export default async function Page({ params }: Props) {
  return <Contact locale={(await params).locale as Locale} />;
}
