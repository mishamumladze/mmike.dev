import Link from "next/link";
import { Jobs } from "@/components/Jobs";
import { byId, events, person, skills } from "@/lib/data";
import { getMessages, href, languageName, type Locale } from "@/lib/i18n";

const section = "mt-24 grid gap-x-12 gap-y-8 lg:grid-cols-[14rem_minmax(0,1fr)]";

export function About({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const { about } = messages;
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div data-parts="about" className="shell flex flex-col pt-10 sm:pt-16">
      <div data-part="intro">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{about.title}</h1>
      <div className="mt-8 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <div className="max-w-[42rem]">
          <p className="text-2xl leading-snug sm:text-3xl">{about.lead}</p>
          <p className="mt-6 text-lg">{about.p1}</p>
          <p className="mt-4 text-lg">{about.p2}</p>
        </div>
        <div className="h-fit rounded-lg bg-raised p-6">
          <p className="text-muted">{about.bioLabel}</p>
          <p className="mt-2 text-2xl font-medium" lang="en">
            {person.bio}
          </p>
        </div>
      </div>
      </div>

      <section data-part="experience" className={section} aria-labelledby="experience">
        <h2 id="experience" className="text-3xl">
          {about.experience}
        </h2>
        <Jobs messages={messages} locale={locale} />
      </section>

      <section data-part="history" className={section} aria-labelledby="history">
        <div>
          <h2 id="history" className="text-3xl">
            {about.history}
          </h2>
          <p className="mt-3 text-muted">{about.historyLead}</p>
        </div>
        <ol className="flex flex-col gap-5">
          {events.map(({ id, date }) => (
            <li key={id} className="grid gap-x-8 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <time dateTime={date} className="text-muted">
                {month.format(new Date(`${date}-01T00:00:00Z`))}
              </time>
              <p className="max-w-[36rem]">{about.events[id]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section data-part="skills" className={section} aria-labelledby="skills">
        <div>
          <h2 id="skills" className="text-3xl">
            {about.skills}
          </h2>
          <p className="mt-3 text-muted">{about.skillsLead}</p>
        </div>
        <div className="grid gap-x-12 gap-y-12 md:grid-cols-2">
          {skills.map(({ group, items }) => (
            <div key={group}>
              <h3 className="text-xl">{about.groups[group]}</h3>
              <ul className="mt-4 flex flex-col gap-3">
                {items.map(({ name, projects, job }) => (
                  <li key={name}>
                    {name}
                    <span className="block text-sm text-muted">
                      {job}
                      {projects?.map((id, i) => (
                        <span key={id}>
                          {i > 0 && ", "}
                          <Link href={href(locale, `/projects/${byId(id).slug}`)} className="link">
                            {byId(id).name}
                          </Link>
                        </span>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section data-part="principles" className={section} aria-labelledby="principles">
        <h2 id="principles" className="text-3xl">
          {about.principles}
        </h2>
        <ul className="flex max-w-[42rem] flex-col gap-4 text-xl">
          {Object.entries(about.rules).map(([key, rule]) => (
            <li key={key}>{rule}</li>
          ))}
        </ul>
      </section>

      <section data-part="languages" className={section} aria-labelledby="languages">
        <h2 id="languages" className="text-3xl">
          {about.languages}
        </h2>
        <dl className="flex flex-wrap gap-x-14 gap-y-6">
          {(["ka", "en", "ru"] as const).map((code) => (
            <div key={code}>
              <dt className="text-xl font-medium">{languageName(code, locale)}</dt>
              <dd className="text-muted">{about.spoken[code]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
