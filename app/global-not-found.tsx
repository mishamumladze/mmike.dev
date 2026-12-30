import type { Metadata } from "next";
import { NotResponding } from "@/components/NotResponding";
import { getMessages, locales, type Locale, type Messages } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = { title: "mmike.dev (Not Responding)", robots: { index: false } };

export default function GlobalNotFound() {
  const each = <K extends keyof Messages>(key: K) => Object.fromEntries(locales.map((locale) => [locale, getMessages(locale)[key]])) as Record<Locale, Messages[K]>;
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <NotResponding texts={each("notFound")} eggs={each("eggs")} />
      </body>
    </html>
  );
}
