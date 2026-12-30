const zone = "Asia/Tbilisi";
const week = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** 0 when it is already Monday in Tbilisi. */
export function daysUntilMonday(now: Date): number {
  const day = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: zone }).format(now);
  return (7 - week.indexOf(day)) % 7;
}

/** Small notes the footer clock adds at special moments. */
export function moment(now: Date): "newYear" | "late" | undefined {
  const parts = new Intl.DateTimeFormat("en-GB", { month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23", timeZone: zone }).formatToParts(now);
  const [day, month, hour] = ["day", "month", "hour"].map((type) => Number(parts.find((p) => p.type === type)!.value));
  if ((month === 12 && day === 31) || (month === 1 && day <= 2)) return "newYear";
  return hour >= 2 && hour < 6 ? "late" : undefined;
}

export function dayAndTime(now: Date, locale: string): { day: string; time: string } {
  return {
    day: new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: zone }).format(now),
    time: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone }).format(now),
  };
}
