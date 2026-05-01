import { describe, expect, it, vi } from "vitest";
import { DEFAULT_FOCUSREST_SETTINGS } from "./settingsService";
import {
  POSTPONE_EDUCATIONAL_MESSAGE,
  advanceTimerState,
  canPostponeBreak,
  createIdleTimerState,
  finishEmergencyBreak,
  getTimerStateSnapshot,
  pauseBreakForEmergency,
  postponeBreak,
  resumeBreakAfterEmergency,
  startTimerForWorkday,
} from "./timerService";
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

describe("timerService", () => {
  it("keeps the initial state IDLE before the workday starts", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(8, 30));

    expect(state.currentState).toBe("IDLE");
    expect(state.cycleIndex).toBe(0);
  });

  it("starts WORK_RUNNING at the beginning of the first cycle", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9));

    expect(state.currentState).toBe("WORK_RUNNING");
    expect(state.cycleIndex).toBe(1);
    expect(state.workStartedAt).toBe(at(9));
    expect(state.plannedBreakStartAt).toBe(at(9, 50));
  });

  it("enters BREAK_WARNING when the break warning window starts", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 45));

    expect(state.currentState).toBe("BREAK_WARNING");
  });

  it("skips BREAK_WARNING when breakWarningMinutes is 0", () => {
    const settings = settingsWith({ breakWarningMinutes: 0 });
    const beforeBreak = startTimerForWorkday(settings, at(9, 49));
    const atBreak = advanceTimerState(beforeBreak, settings, at(9, 50));

    expect(beforeBreak.currentState).toBe("WORK_RUNNING");
    expect(atBreak.currentState).toBe("BREAK_RUNNING");
  });

  it("enters BREAK_RUNNING when the work block ends", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 50));

    expect(state.currentState).toBe("BREAK_RUNNING");
    expect(state.breakStartedAt).toBe(at(9, 50));
  });

  it("enters DAY_FINISHED when workdayEnd is reached", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(18));

    expect(state.currentState).toBe("DAY_FINISHED");
  });

  it("postpones the break by adding minutes to the planned break start", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 46));
    const result = postponeBreak(state, DEFAULT_FOCUSREST_SETTINGS, 5, at(9, 46));

    expect(result.postponedMinutesAdded).toBe(5);
    expect(result.state.currentState).toBe("BREAK_POSTPONED");
    expect(result.state.postponedMinutesUsed).toBe(5);
    expect(result.state.plannedBreakStartAt).toBe(at(9, 55));
  });

  it("does not let postponement exceed the configured cycle maximum", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 46));
    const result = postponeBreak(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      20,
      at(9, 46),
    );

    expect(result.postponedMinutesAdded).toBe(15);
    expect(result.state.postponedMinutesUsed).toBe(15);
    expect(result.state.plannedBreakStartAt).toBe(at(10, 5));
  });

  it("returns canPostpone false after reaching the maximum postponement", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 46));
    const result = postponeBreak(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      15,
      at(9, 46),
    );

    expect(result.canPostpone).toBe(false);
    expect(
      canPostponeBreak(result.state, DEFAULT_FOCUSREST_SETTINGS, at(9, 46)),
    ).toBe(false);
  });

  it("returns the educational message after a postponement", () => {
    const settings = settingsWith({ maxPostponeMinutesPerCycle: 15 });
    const state = startTimerForWorkday(settings, at(9, 46));
    const result = postponeBreak(state, settings, 5, at(9, 46));

    expect(result.message).toBe(POSTPONE_EDUCATIONAL_MESSAGE);
  });

  it("uses timestamp jumps without depending on setInterval", () => {
    const setIntervalSpy = vi.spyOn(globalThis, "setInterval");
    const state = createIdleTimerState(at(8));
    const advancedState = advanceTimerState(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 50),
    );

    expect(advancedState.currentState).toBe("BREAK_RUNNING");
    expect(setIntervalSpy).not.toHaveBeenCalled();

    setIntervalSpy.mockRestore();
  });

  it("calculates multiple cycles coherently inside the workday", () => {
    const firstCycle = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9));
    const secondCycle = advanceTimerState(
      firstCycle,
      DEFAULT_FOCUSREST_SETTINGS,
      at(10, 5),
    );

    expect(secondCycle.currentState).toBe("WORK_RUNNING");
    expect(secondCycle.cycleIndex).toBe(2);
    expect(secondCycle.workStartedAt).toBe(at(10));
    expect(secondCycle.plannedBreakStartAt).toBe(at(10, 50));
  });

  it("calculates remaining time for the current internal state", () => {
    const state = startTimerForWorkday(DEFAULT_FOCUSREST_SETTINGS, at(9, 40));
    const snapshot = getTimerStateSnapshot(
      state,
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 40),
    );

    expect(snapshot.timeRemainingMs).toBe(10 * 60 * 1000);
    expect(snapshot.totalCycles).toBe(9);
  });

  it("can represent an emergency pause during a running break", () => {
    const breakState = startTimerForWorkday(
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 50),
    );
    const pausedState = pauseBreakForEmergency(
      breakState,
      DEFAULT_FOCUSREST_SETTINGS,
      "urgent call",
      at(9, 51),
    );

    expect(pausedState.currentState).toBe("EMERGENCY_PAUSED");
    expect(pausedState.emergencyReason).toBe("urgent call");
    expect(pausedState.emergencyPausedRemainingMs).toBe(9 * 60 * 1000);
  });

  it("keeps remaining break time frozen while emergency is paused", () => {
    const breakState = startTimerForWorkday(
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 55),
    );
    const pausedState = pauseBreakForEmergency(
      breakState,
      DEFAULT_FOCUSREST_SETTINGS,
      "urgent call",
      at(9, 55),
    );
    const snapshot = getTimerStateSnapshot(
      pausedState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(10),
    );

    expect(snapshot.currentState).toBe("EMERGENCY_PAUSED");
    expect(snapshot.timeRemainingMs).toBe(5 * 60 * 1000);
  });

  it("resumes a paused emergency break with the preserved remaining time", () => {
    const breakState = startTimerForWorkday(
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 55),
    );
    const pausedState = pauseBreakForEmergency(
      breakState,
      DEFAULT_FOCUSREST_SETTINGS,
      undefined,
      at(9, 55),
    );
    const resumedState = resumeBreakAfterEmergency(
      pausedState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(10),
    );
    const snapshot = getTimerStateSnapshot(
      resumedState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(10),
    );

    expect(snapshot.currentState).toBe("BREAK_RUNNING");
    expect(snapshot.timeRemainingMs).toBe(5 * 60 * 1000);
  });

  it("finishes an emergency break and starts the next work block", () => {
    const breakState = startTimerForWorkday(
      DEFAULT_FOCUSREST_SETTINGS,
      at(9, 55),
    );
    const pausedState = pauseBreakForEmergency(
      breakState,
      DEFAULT_FOCUSREST_SETTINGS,
      undefined,
      at(9, 55),
    );
    const workState = finishEmergencyBreak(
      pausedState,
      DEFAULT_FOCUSREST_SETTINGS,
      at(10),
    );

    expect(workState.currentState).toBe("WORK_RUNNING");
    expect(workState.cycleIndex).toBe(2);
    expect(workState.workStartedAt).toBe(at(10));
    expect(workState.plannedBreakStartAt).toBe(at(10, 50));
  });

  it("finishes an emergency break as DAY_FINISHED when workday is over", () => {
    const settings = settingsWith({
      workdayEnd: "10:00",
    });
    const breakState = startTimerForWorkday(settings, at(9, 55));
    const pausedState = pauseBreakForEmergency(
      breakState,
      settings,
      undefined,
      at(9, 55),
    );
    const finishedState = finishEmergencyBreak(pausedState, settings, at(10));

    expect(finishedState.currentState).toBe("DAY_FINISHED");
  });
});
