import type { FocusRestSettings } from "../types/settings";
import { addMinutes, timestampForTimeValue } from "../utils/time";

export type WorkdayBounds = {
  startAt: number;
  endAt: number;
};

export type CycleSchedule = {
  cycleIndex: number;
  workStartedAt: number;
  plannedBreakStartAt: number;
  breakEndsAt: number;
};

export function getWorkdayBounds(
  settings: FocusRestSettings,
  referenceTimestamp: number,
): WorkdayBounds {
  const startAt = timestampForTimeValue(
    settings.workdayStart,
    referenceTimestamp,
  );
  const endAt = timestampForTimeValue(settings.workdayEnd, referenceTimestamp);

  if (endAt <= startAt) {
    throw new Error("workdayEnd must be after workdayStart");
  }

  return { startAt, endAt };
}

export function calculateCycleSchedule(
  settings: FocusRestSettings,
  cycleIndex: number,
  workStartedAt: number,
): CycleSchedule {
  const plannedBreakStartAt = addMinutes(
    workStartedAt,
    settings.workDurationMinutes,
  );
  const breakEndsAt = addMinutes(
    plannedBreakStartAt,
    settings.breakDurationMinutes,
  );

  return {
    cycleIndex,
    workStartedAt,
    plannedBreakStartAt,
    breakEndsAt,
  };
}

export function calculateTotalCyclesForWorkday(
  settings: FocusRestSettings,
  referenceTimestamp: number,
): number {
  const bounds = getWorkdayBounds(settings, referenceTimestamp);
  const workdayDurationMs = bounds.endAt - bounds.startAt;
  const cycleDurationMs =
    (settings.workDurationMinutes + settings.breakDurationMinutes) * 60 * 1000;
  const workDurationMs = settings.workDurationMinutes * 60 * 1000;

  if (workdayDurationMs < workDurationMs) {
    return 0;
  }

  return Math.floor((workdayDurationMs + settings.breakDurationMinutes * 60 * 1000) / cycleDurationMs);
}

export function isInsideWorkday(
  settings: FocusRestSettings,
  timestamp: number,
): boolean {
  const bounds = getWorkdayBounds(settings, timestamp);

  return timestamp >= bounds.startAt && timestamp < bounds.endAt;
}
