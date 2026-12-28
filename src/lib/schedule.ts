export type WeekdayId =
  | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

const WEEKDAYS: WeekdayId[] = [
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
];

export interface ScheduleRange {
  from: number;
  to: number;
  timezone: string;
  date: string;
}

function safeTimeZone(timezone: string): string {
  try {
    new Intl.DateTimeFormat("en", { timeZone: timezone }).format(0);
    return timezone;
  } catch {
    return "UTC";
  }
}

function partsAt(timestamp: number, timezone: string): Record<string, number> {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(timestamp));
  return Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, Number(part.value)]));
}

/** Converts a local wall-clock midnight into Unix seconds, accounting for DST. */
function localMidnightUnix(year: number, month: number, day: number, timezone: string): number {
  const targetWallClock = Date.UTC(year, month - 1, day, 0, 0, 0);
  let candidate = targetWallClock;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const actual = partsAt(candidate, timezone);
    const actualWallClock = Date.UTC(actual.year, actual.month - 1, actual.day, actual.hour, actual.minute, actual.second);
    const adjustment = targetWallClock - actualWallClock;
    if (adjustment === 0) break;
    candidate += adjustment;
  }

  return Math.floor(candidate / 1000);
}

export function getNextWeekdayRange(
  requestedDay: WeekdayId,
  timezoneInput: string,
  now = new Date(),
): ScheduleRange {
  const timezone = safeTimeZone(timezoneInput);
  const localNow = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone, weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const values = Object.fromEntries(localNow.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  const currentDay = WEEKDAYS.indexOf(values.weekday.toLowerCase() as WeekdayId);
  const wantedDay = WEEKDAYS.indexOf(requestedDay);
  const dayOffset = (wantedDay - currentDay + 7) % 7;

  const date = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day) + dayOffset));
  const nextDate = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1));
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  const from = localMidnightUnix(year, month, day, timezone);
  const to = localMidnightUnix(nextDate.getUTCFullYear(), nextDate.getUTCMonth() + 1, nextDate.getUTCDate(), timezone);

  return {
    from, to, timezone,
    date: [year, String(month).padStart(2, "0"), String(day).padStart(2, "0")].join("-"),
  };
}
