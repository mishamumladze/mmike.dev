import { BrandIcon } from "@/components/BrandIcon";
import { CopyButton } from "@/components/CopyButton";
import { GitHubIcon } from "@/components/GitHubIcon";
import { contacts, person } from "@/lib/data";
import { getMessages, type Locale } from "@/lib/i18n";
import { fill } from "@/lib/text";

export function Contact({ locale }: { locale: Locale }) {
  const { contact } = getMessages(locale);

  return (
    <div className="shell pt-10 sm:pt-16">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{contact.title}</h1>
      <p className="mt-5 max-w-[36rem] text-lg text-muted">{contact.lead}</p>

      <h2 className="sr-only">{contact.channels}</h2>
      <ul data-parts="contacts" className="mt-14 flex flex-col border-t border-line">
        {contacts.map(({ id, name, value, url }) => (
          <li key={id} data-part={id} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-4 border-b border-line py-3 sm:grid-cols-[1.25rem_8rem_minmax(0,1fr)_auto]">
            <span className="text-muted">
              <BrandIcon id={id} size={20} />
            </span>
            <span className="text-muted max-sm:text-sm">{name}</span>
            <span className="text-[clamp(0.9rem,4.1vw,1.05rem)] sm:text-[clamp(1.05rem,2.6vw,1.6rem)] font-medium max-sm:col-start-2 max-sm:row-start-2">
              {url ? (
                <a href={url} className="link">
                  {value}
                </a>
              ) : (
                <span title={contact.discordHint}>{value}</span>
              )}
            </span>
            <span className="max-sm:col-start-3 max-sm:row-span-2 max-sm:row-start-1">
              <CopyButton value={id === "linkedin" ? url! : value} label={fill(contact.copyThis, { name })} text={contact} compact />
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-20 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        <section>
          <h2 className="text-muted">{contact.elsewhere}</h2>
          <a href={person.github} className="link flex min-h-11 w-fit items-center gap-2">
            <GitHubIcon /> mishamumladze
          </a>
          <a href={person.oxet} className="link flex min-h-11 w-fit items-center gap-2">
            <GitHubIcon /> Oxet-Team
          </a>
        </section>
        <section>
          <h2 className="text-muted">{contact.location}</h2>
          <p className="py-2">{contact.place}</p>
        </section>
        <section>
          <h2 className="text-muted">{contact.openTo}</h2>
          <ul className="flex flex-col gap-2 py-2">
            {Object.entries(contact.open).map(([key, item]) => (
              <li key={key}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
