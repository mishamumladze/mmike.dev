import { contacts, person } from "@/lib/data";
import type { Locale, Messages } from "@/lib/i18n";
import { fill } from "@/lib/text";
import { BrandIcon } from "./BrandIcon";
import { Clock } from "./Clock";
import { CopyButton } from "./CopyButton";
import { GitHubIcon } from "./GitHubIcon";
import { StreetDog } from "./StreetDog";
import { TerminalButton } from "./TerminalButton";

const box = "grid size-11 place-items-center rounded-md text-muted transition-colors hover:text-accent";

export function Footer({ locale, messages }: { locale: Locale; messages: Messages }) {
  const { contact, footer } = messages;
  return (
    <footer className="mt-28 border-t border-line">
      <div className="shell relative">
        <StreetDog text={messages.dog} />
      </div>
      <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-8 py-14">
        <div>
          <h2 className="text-2xl">{footer.title}</h2>
          <p className="mt-2 mb-5">
            <a href={`mailto:${person.email}`} className="link">
              {person.email}
            </a>
          </p>
          <CopyButton value={person.email} label={contact.copy} text={contact} />
        </div>
        <ul className="-mx-3 flex flex-wrap">
          <li>
            <a href={person.github} aria-label="GitHub" title="GitHub" className={box}>
              <GitHubIcon size={20} />
            </a>
          </li>
          {contacts.map(({ id, name, value, url }) => (
            <li key={id}>
              {url ? (
                <a href={url} aria-label={`${name}: ${value}`} title={name} className={box}>
                  <BrandIcon id={id} size={20} />
                </a>
              ) : (
                <CopyButton value={value} label={fill(contact.copyThis, { name })} text={contact} icon={<BrandIcon id={id} size={20} />} compact />
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="shell flex items-center justify-between gap-4 pb-6 text-sm text-muted">
        <Clock locale={locale} text={footer} />
        <TerminalButton label={footer.terminal} />
      </div>
    </footer>
  );
}
