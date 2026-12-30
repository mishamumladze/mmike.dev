const zone = "Asia/Tbilisi";
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** 0 when it is already Monday in Tbilisi. */
export function daysUntilMonday(now: Date): number {
  const day = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: zone }).format(now);
  return (7 - week.indexOf(day)) % 7;
}

export function dayAndTime(now: Date, locale: string): { day: string; time: string } {
  return {
    day: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: zone }).format(now),
    time: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone }).format(now),
  };
}
