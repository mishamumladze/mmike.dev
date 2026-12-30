import type { MetadataRoute } from "next";
import { person, projects } from "@/lib/data";
import { href, isReady, locales } from "@/lib/i18n";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/projects", "/about", "/contact", ...projects.map((p) => `/projects/${p.slug}`)];
  return locales.filter(isReady).flatMap((locale) => paths.map((path) => ({ url: person.site + href(locale, path) })));
}
