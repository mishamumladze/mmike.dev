"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";

const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3600],
  ["minute", 60],
];

/** A date in the exported page, "2 days ago" once the visitor's clock is known. */
export function When({ date, locale }: { date: string; locale: Locale }) {
  const [now, setNow] = useState<number>();
  useEffect(() => setNow(Date.now()), []);

  const time = new Date(date);
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Asia/Tbilisi" }).format(time);
  const seconds = now ? Math.min(0, Math.round((time.getTime() - now) / 1000)) : 0;
  const [unit, size] = steps.find(([, s]) => -seconds >= s) ?? steps.at(-1)!;
  return (
    <time dateTime={date} title={full}>
      {now ? new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(Math.trunc(seconds / size), unit) : full}
    </time>
  );
}
