import en from "@/messages/en.json";
import ka from "@/messages/ka.json";
import ru from "@/messages/ru.json";
import { hasText, overlay, type Tree } from "./text";

export type Messages = typeof en;
export const locales = ["en", "ru", "ka"] as const;
export type Locale = (typeof locales)[number];

const translated: Record<Exclude<Locale, "en">, Tree> = { ru, ka };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Missing strings fall back to English until the translate script has filled them. */
export function getMessages(locale: Locale): Messages {
  return locale === "en" ? en : overlay(en, translated[locale]);
}

/** A language can be picked once its file has been translated. */
export function isReady(locale: Locale): boolean {
  return locale === "en" || hasText(translated[locale]);
}

/** English lives at the root, the others under /ru and /ka. */
export function href(locale: Locale, path: string): string {
  if (locale === "en") return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Each language's own name, from the browser and Node language data. */
export function languageName(locale: Locale, display: Locale = locale): string {
  const name = new Intl.DisplayNames([display], { type: "language" }).of(locale) ?? locale;
  // Georgian doesn't capitalize words.
  return display === "ka" ? name : name.charAt(0).toLocaleUpperCase(display) + name.slice(1);
}
