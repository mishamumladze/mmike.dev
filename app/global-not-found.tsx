import type { Metadata } from "next";
import { NotResponding } from "@/components/NotResponding";
import { getMessages, locales } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = { title: "mmike.dev (Not Responding)", robots: { index: false } };

export default function GlobalNotFound() {
  const texts = Object.fromEntries(locales.map((locale) => [locale, getMessages(locale).notFound]));
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <NotResponding texts={texts as Record<(typeof locales)[number], (typeof texts)[string]>} />
      </body>
    </html>
  );
}
