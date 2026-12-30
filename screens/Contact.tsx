import { Mail } from "lucide-react";
import { CopyEmail } from "@/components/CopyEmail";
import { GitHubIcon } from "@/components/GitHubIcon";
import { person } from "@/lib/data";
import { getMessages, type Locale } from "@/lib/i18n";

export function Contact({ locale }: { locale: Locale }) {
  const { contact } = getMessages(locale);

  return (
    <div className="shell pt-10 sm:pt-16">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{contact.title}</h1>
      <p className="mt-5 max-w-[36rem] text-lg text-muted">{contact.lead}</p>

      <h2 className="sr-only">{contact.email}</h2>
      <p className="mt-14 text-[clamp(1.15rem,4.6vw,3.25rem)] leading-tight font-medium">
        <a href={`mailto:${person.email}`} className="link">
          {person.email}
        </a>
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <CopyEmail email={person.email} text={contact} />
        <a href={`mailto:${person.email}`} className="button-quiet">
          <Mail size={18} aria-hidden="true" />
          {contact.write}
        </a>
      </div>

      <div className="mt-20 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        <section>
          <h2 className="text-muted">{contact.phone}</h2>
          <a href={`tel:${person.phone.replaceAll(" ", "")}`} className="link inline-flex min-h-11 items-center">
            {person.phone}
          </a>
        </section>
        <section>
          <h2 className="text-muted">{contact.location}</h2>
          <p className="py-2">{contact.place}</p>
        </section>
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
