import type { HoursConfig } from "./business-schema";

type HoursDay = HoursConfig["days"][number];

export type OpenStatus = {
  kind: "open" | "closed" | "appointment-only" | "unavailable";
  label: string;
};

function minutes(value: string): number {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function localClock(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;
  return {
    day: read("weekday"),
    minute: Number(read("hour")) * 60 + Number(read("minute")),
  };
}

function formatTime(value: string): string {
  const [rawHour, minute] = value.split(":").map(Number);
  const suffix = rawHour >= 12 ? "PM" : "AM";
  const hour = rawHour % 12 || 12;
  return `${hour}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function formatBusinessHours(day: HoursDay): string {
  if (day.status === "closed") return "Closed";
  if (day.status === "appointment-only") return "By appointment";
  return day.periods
    .map(({ open, close }) => `${formatTime(open)}–${formatTime(close)}`)
    .join(", ");
}

export function getTodayHours(
  hours: HoursConfig | undefined,
  timeZone: string,
  date = new Date(),
): { day: string; hours: string } | undefined {
  if (!hours) return;
  try {
    const { day } = localClock(date, timeZone);
    const schedule = hours.days.find((item) => item.day === day);
    return schedule
      ? { day: schedule.day, hours: formatBusinessHours(schedule) }
      : undefined;
  } catch {
    return;
  }
}

export function getOpenStatus(
  hours: HoursConfig | undefined,
  timeZone: string,
  date = new Date(),
): OpenStatus {
  if (!hours?.showOpenStatus) {
    return { kind: "unavailable", label: "See hours" };
  }

  try {
    const now = localClock(date, timeZone);
    const todayIndex = hours.days.findIndex(({ day }) => day === now.day);
    if (todayIndex < 0) {
      return { kind: "unavailable", label: "See hours" };
    }

    const today = hours.days[todayIndex];
    const previous =
      hours.days[(todayIndex - 1 + hours.days.length) % hours.days.length];
    const inTodayPeriod = today.periods.some(({ open, close }) => {
      const start = minutes(open);
      const end = minutes(close);
      return end > start
        ? now.minute >= start && now.minute < end
        : now.minute >= start;
    });
    const inPreviousOvernight = previous.periods.some(
      ({ open, close }) =>
        minutes(close) < minutes(open) && now.minute < minutes(close),
    );

    if (inTodayPeriod || inPreviousOvernight) {
      return { kind: "open", label: "Open now" };
    }
    if (today.status === "appointment-only") {
      return { kind: "appointment-only", label: "By appointment" };
    }
    return { kind: "closed", label: "Closed now" };
  } catch {
    return { kind: "unavailable", label: "See hours" };
  }
}
