import { getMessages, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { Work } from "@/screens/Work";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const locale = (await params).locale as Locale;
  const { title, description } = getMessages(locale).meta.work;
  return pageMetadata(locale, "/work", title, description);
}

export default async function Page({ params }: Props) {
  return <Work locale={(await params).locale as Locale} />;
}
