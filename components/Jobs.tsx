import { jobs } from "@/lib/data";
import type { Messages } from "@/lib/i18n";

export function Jobs({ messages, brief }: { messages: Messages; brief?: boolean }) {
  const { about } = messages;
  const Title = "h3";
  return (
    <ol className={brief ? "flex flex-col gap-7" : "flex flex-col gap-12"}>
      {jobs.map((job) => {
        const text = about.jobs[job.id];
        const place = job.place ?? ("place" in text ? text.place : "");
        return (
          <li key={job.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[8rem_minmax(0,1fr)]">
            <p className="text-muted tabular-nums">{`${job.from}–${job.to ?? about.now}`}</p>
            <div>
              <Title className="text-xl">{text.role}</Title>
              <p className="mt-1 text-muted">{place}</p>
              {!brief && <p className="mt-3 max-w-[40rem]">{text.text}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
