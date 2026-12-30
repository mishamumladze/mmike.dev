import type { Metadata } from "next";
import { person } from "./data";
import { href, isReady, locales, type Locale } from "./i18n";

export function pageMetadata(locale: Locale, path: string, title: string, description: string): Metadata {
  const ready = locales.filter(isReady);
  const canonical = href(isReady(locale) ? locale : "en", path);
  const fullTitle = path === "/" ? title : `${title} | ${person.name}`;
  return {
    metadataBase: new URL(person.site),
    title: fullTitle,
    description,
    alternates: {
      canonical,
      languages: { ...Object.fromEntries(ready.map((l) => [l, href(l, path)])), "x-default": path },
    },
    robots: isReady(locale) ? undefined : { index: false },
    openGraph: { title: fullTitle, description, url: canonical, siteName: "mmike.dev", type: "website", locale, images: [{ url: "/og.png", width: 1200, height: 630, alt: person.name }] },
    twitter: { card: "summary_large_image" },
  };
}
