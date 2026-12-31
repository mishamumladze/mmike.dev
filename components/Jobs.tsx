import { jobs } from "@/lib/data";
import type { Locale, Messages } from "@/lib/i18n";

export function Jobs({ messages, locale, brief }: { messages: Messages; locale: Locale; brief?: boolean }) {
  const { about } = messages;
  const month = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  const date = (value: string) => (value.includes("-") ? month.format(new Date(`${value}-01T00:00:00Z`)) : value);
  return (
    <ol data-parts="jobs" className={brief ? "flex flex-col gap-7" : "flex flex-col gap-12"}>
      {jobs.map((job) => {
        const text = about.jobs[job.id];
        const place = job.place ?? ("place" in text ? text.place : "");
        return (
          <li key={job.id} data-part={job.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <p className="text-muted tabular-nums">{job.from === job.to ? job.from : `${date(job.from)}–${job.to ? date(job.to) : about.now}`}</p>
            <div>
              <h3 className="text-xl">{text.role}</h3>
              <p className="mt-1 text-muted">{place}</p>
              {!brief && <p className="mt-3 max-w-[40rem]">{text.text}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
