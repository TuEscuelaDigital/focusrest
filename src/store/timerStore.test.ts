import { describe, expect, it } from "vitest";
import { DEFAULT_FOCUSREST_SETTINGS } from "../services/settingsService";
import {
  getTimerStateSnapshot,
  startTimerForWorkday,
} from "../services/timerService";
import {
  createDevBreakTimerState,
  createInactiveTimerSnapshot,
  formatTimerRemaining,
  getBreakProgressPercent,
  getTimerStatusView,
  normalizeEmergencyReason,
} from "./timerStore";

function at(hours: number, minutes = 0): number {
  return new Date(2026, 0, 1, hours, minutes, 0, 0).getTime();
}

describe("timerStore helpers", () => {
  it("returns an idle view when the journey is not active", () => {
    const snapshot = createInactiveTimerSnapshot(
      DEFAULT_FOCUSREST_SETTINGS,
      at(19),
    );
    const view = getTimerStatusView(snapshot, false);

    expect(snapshot.currentState).toBe("IDLE");
    expect(view.label).toBe("IDLE");
    expect(view.shouldShowRemainingTime).toBe(false);
  });

  it("does not expose remaining time during WORK_RUNNING", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 10));
    const snapshot = getTimerStateSnapshot(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 10),
    );
    const view = getTimerStatusView(snapshot, true);

    expect(snapshot.currentState).toBe("WORK_RUNNING");
    expect(view.label).toBe("Jornada activa");
    expect(view.shouldShowRemainingTime).toBe(false);
    expect(view.remainingTimeLabel).toBeUndefined();
  });

  it("shows remaining time during BREAK_WARNING", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 46));
    const snapshot = getTimerStateSnapshot(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 46),
    );
    const view = getTimerStatusView(snapshot, true);

    expect(snapshot.currentState).toBe("BREAK_WARNING");
    expect(view.label).toBe("Aviso de descanso");
    expect(view.shouldShowRemainingTime).toBe(true);
    expect(view.remainingTimeLabel).toBe("04:00");
  });

  it("formats milliseconds as mm:ss", () => {
    expect(formatTimerRemaining(61_000)).toBe("01:01");
    expect(formatTimerRemaining(0)).toBe("00:00");
  });

  it("calculates break progress only during BREAK_RUNNING", () => {
    const breakState = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 55));
    const breakSnapshot = getTimerStateSnapshot(
      breakState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 55),
    );
    const workState = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 10));
    const workSnapshot = getTimerStateSnapshot(
      workState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 10),
    );

    expect(getBreakProgressPercent(breakSnapshot, DEFAULT_FOCUSREST_SETTINGS)).toBe(50);
    expect(getBreakProgressPercent(workSnapshot, DEFAULT_FOCUSREST_SETTINGS)).toBe(0);
  });

  it("normalizes optional emergency reasons", () => {
    expect(normalizeEmergencyReason(" reunion urgente ")).toBe("reunion urgente");
    expect(normalizeEmergencyReason("   ")).toBeUndefined();
    expect(normalizeEmergencyReason(undefined)).toBeUndefined();
  });

  it("creates a valid DEV break state for visual testing", () => {
    const now = at(10);
    const devState = createDevBreakTimerState(DEFAULT_FOCUSREST_SETTINGS, now);
    const snapshot = getTimerStateSnapshot(
      devState,
      DEFAULT_FOCUSREST_SETTINGS,
      now,
    );

    expect(devState.currentState).toBe("BREAK_RUNNING");
    expect(devState.cycleIndex).toBe(1);
    expect(devState.breakStartedAt).toBe(now);
    expect(devState.plannedBreakStartAt).toBe(now);
    expect(snapshot.currentState).toBe("BREAK_RUNNING");
    expect(snapshot.timeRemainingMs).toBe(
      DEFAULT_FOCUSREST_SETTINGS.breakDurationMinutes * 60 * 1000,
    );
  });
});
