import "@/app/globals.css";
import { contacts, person } from "@/lib/data";
import { getMessages, isReady, languageName, locales, type Locale } from "@/lib/i18n";
import { EasterEggs } from "./EasterEggs";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** The full document around every page. English and /[locale] each use it as their root layout. */
export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const messages = getMessages(locale);
  const structured = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: person.name,
    url: person.site,
    email: person.email,
    jobTitle: "Developer",
    address: { "@type": "PostalAddress", addressLocality: "Tbilisi", addressCountry: "GE" },
    telephone: person.phone,
    sameAs: [person.github, person.oxet, contacts.find((c) => c.id === "linkedin")!.url],
  };

  return (
    <html lang={isReady(locale) ? locale : "en"} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <a href="#content" className="button-main fixed top-3 left-3 z-40 -translate-y-24 focus:translate-y-0">
          {messages.nav.skip}
        </a>
        <Header
          locale={locale}
          text={messages.nav}
          languages={locales.map((code) => ({ code, name: languageName(code), ready: isReady(code) }))}
        />
        <main id="content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer locale={locale} messages={messages} />
        <EasterEggs locale={locale} email={person.email} monday={messages.monday} eggs={messages.eggs} crash={messages.crash} customize={messages.customize} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      </body>
    </html>
  );
}
