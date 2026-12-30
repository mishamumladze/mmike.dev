"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href, type Locale, type Messages } from "@/lib/i18n";

export type Language = { code: Locale; name: string; ready: boolean };

export function Header({ locale, text, languages }: { locale: Locale; text: Messages["nav"]; languages: Language[] }) {
  const pathname = usePathname() ?? "/";
  const path = locale === "en" ? pathname : pathname.replace(`/${locale}`, "") || "/";
  const links = [
    { path: "/projects", label: text.projects },
    { path: "/about", label: text.about },
    { path: "/contact", label: text.contact },
  ];

  return (
    <header className="shell flex flex-wrap items-center gap-x-8 gap-y-1 py-5">
      <Link href={href(locale, "/")} className="py-2 text-lg font-medium">
        mmike.dev
      </Link>
      <nav aria-label={text.main} className="order-last flex w-full flex-wrap gap-x-6 sm:order-none sm:ml-auto sm:w-auto">
        {links.map((link) => {
          const here = path === link.path || path.startsWith(`${link.path}/`);
          return (
            <Link
              key={link.path}
              href={href(locale, link.path)}
              aria-current={path === link.path ? "page" : undefined}
              className={`border-b-2 py-2 transition-colors ${here ? "border-accent" : "border-transparent text-muted hover:text-text"}`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div role="group" aria-label={text.language} className="ml-auto flex rounded-md border border-line p-0.5 text-sm sm:ml-0">
        {languages.map(({ code, name, ready }) => {
          const label = code.toUpperCase();
          const box = "grid min-h-9 min-w-10 place-items-center rounded-[4px] px-2";
          if (!ready) {
            return (
              <span key={code} title={text.untranslated} className={`${box} cursor-not-allowed text-muted opacity-60`}>
                <span aria-hidden="true">{label}</span>
                <span className="sr-only">{`${name}: ${text.untranslated}`}</span>
              </span>
            );
          }
          const current = code === locale;
          return (
            // Each language has its own <html lang>, so this is a full page load on purpose.
            <a
              key={code}
              href={href(code, path)}
              hrefLang={code}
              lang={code}
              aria-label={name}
              title={name}
              aria-current={current ? "true" : undefined}
              className={`${box} transition-colors ${current ? "bg-raised text-text" : "text-muted hover:text-text"}`}
            >
              {label}
            </a>
          );
        })}
      </div>
    </header>
  );
}
