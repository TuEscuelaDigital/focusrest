import { describe, expect, it } from "vitest";
import { DEFAULT_FOCUSREST_SETTINGS } from "./settingsService";
import {
  calculateCycleSchedule,
  calculateTotalCyclesForWorkday,
  getWorkdayBounds,
  isInsideWorkday,
} from "./scheduleService";
import type { FocusRestSettings } from "../types/settings";

function at(hours: number, minutes = 0): number {
  return new Date(2026, 0, 1, hours, minutes, 0, 0).getTime();
}

function settingsWith(
  overrides: Partial<FocusRestSettings>,
): FocusRestSettings {
  return {
    ...DEFAULT_FOCUSREST_SETTINGS,
    ...overrides,
  };
}

describe("scheduleService", () => {
  it("calculates same-day workday bounds from settings", () => {
    const bounds = getWorkdayBounds(DEFAULT_FOCUSREST_SETTINGS, at(12));

    expect(bounds.startAt).toBe(at(9));
    expect(bounds.endAt).toBe(at(18));
  });

  it("calculates a cycle schedule from a work start timestamp", () => {
    const cycle = calculateCycleSchedule(DEFAULT_FOCUSREST_SETTINGS, 2, at(10));

    expect(cycle).toEqual({
      cycleIndex: 2,
      workStartedAt: at(10),
      plannedBreakStartAt: at(10, 50),
      breakEndsAt: at(11),
    });
  });

  it("calculates total coherent cycles inside the workday", () => {
    const totalCycles = calculateTotalCyclesForWorkday(
      DEFAULT_FOCUSREST_SETTINGS,
      at(12),
    );

    expect(totalCycles).toBe(9);
  });

  it("returns 0 total cycles when the workday cannot fit one work block", () => {
    const totalCycles = calculateTotalCyclesForWorkday(
      settingsWith({
        workdayStart: "09:00",
        workdayEnd: "09:30",
        workDurationMinutes: 50,
      }),
      at(9),
    );

    expect(totalCycles).toBe(0);
  });

  it("detects timestamps inside and outside the configured workday", () => {
    expect(isInsideWorkday(DEFAULT_FOCUSREST_SETTINGS, at(8, 59))).toBe(false);
    expect(isInsideWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9))).toBe(true);
    expect(isInsideWorkday(DEFAULT_FOCUSREST_SETTINGS, at(18))).toBe(false);
  });
});
