import { person } from "@/lib/data";
import type { Locale, Messages } from "@/lib/i18n";
import { Clock } from "./Clock";
import { CopyEmail } from "./CopyEmail";
import { GitHubIcon } from "./GitHubIcon";
import { TerminalButton } from "./TerminalButton";

export function Footer({ locale, messages }: { locale: Locale; messages: Messages }) {
  const { contact, footer } = messages;
  return (
    <footer className="mt-28 border-t border-line">
      <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-8 py-14">
        <div>
          <h2 className="text-2xl">{footer.title}</h2>
          <p className="mt-2 mb-5">
            <a href={`mailto:${person.email}`} className="link">
              {person.email}
            </a>
          </p>
          <CopyEmail email={person.email} text={contact} />
        </div>
        <ul className="flex flex-wrap gap-x-7">
          <li>
            <a href={person.github} className="link inline-flex min-h-11 items-center gap-2">
              <GitHubIcon /> GitHub
            </a>
          </li>
          <li>
            <a href={person.oxet} className="link inline-flex min-h-11 items-center">
              Oxet
            </a>
          </li>
          <li>
            <a href={`tel:${person.phone.replaceAll(" ", "")}`} className="link inline-flex min-h-11 items-center">
              {person.phone}
            </a>
          </li>
        </ul>
      </div>
      <div className="shell flex items-center justify-between gap-4 pb-6 text-sm text-muted">
        <Clock locale={locale} text={footer} />
        <TerminalButton label={footer.terminal} />
      </div>
    </footer>
  );
}
