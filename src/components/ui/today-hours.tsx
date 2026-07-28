"use client";

import { Clock } from "lucide-react";
import { useSyncExternalStore } from "react";
import { getOpenStatus, getTodayHours } from "@/lib/hours";
import type { HoursConfig } from "@/lib/business-schema";

export function TodayHours({
  hours,
  timeZone,
}: {
  hours: HoursConfig;
  timeZone: string;
}) {
  const today = useSyncExternalStore(
    () => () => {},
    () => {
      const result = getTodayHours(hours, timeZone);
      const status = getOpenStatus(hours, timeZone);
      return result
        ? `${status.kind}\u0000${status.label}\u0000${result.hours}`
        : "";
    },
    () => "",
  );

  if (!today) return null;
  const [status, statusLabel, schedule] = today.split("\u0000");

  return (
    <p className="today-hours" aria-live="polite">
      <Clock aria-hidden="true" />
      <span className="today-hours__status" data-status={status}>
        {statusLabel}
      </span>
      <span>Today</span>
      <strong>{schedule}</strong>
    </p>
  );
}
