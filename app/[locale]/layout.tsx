import { Shell } from "@/components/Shell";
import type { Locale } from "@/lib/i18n";

export const dynamicParams = false;
export const generateStaticParams = () => [{ locale: "ru" }, { locale: "ka" }];

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> };

export default async function Layout({ children, params }: Props) {
  return <Shell locale={(await params).locale as Locale}>{children}</Shell>;
}
