"use client";

import { useEffect, useState } from "react";
import type { Locale, Messages } from "@/lib/i18n";
import { dayAndTime, daysUntilMonday, moment } from "@/lib/tbilisi";
import { fill } from "@/lib/text";

export function Clock({ locale, text }: { locale: Locale; text: Messages["footer"] }) {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return <p className="min-h-[1.6em]" />;
  const n = daysUntilMonday(now);
  const special = moment(now);
  const { day, time } = dayAndTime(now, locale);
  if (special === "late") return <p>{fill(text.late, { time })}</p>;
  return (
    <p className="min-h-[1.6em]">
      {fill(text.clock, { day, time })} {special === "newYear" ? text.newYear : n === 0 ? text.isMonday : fill(text.countdown, { n })}
    </p>
  );
}
