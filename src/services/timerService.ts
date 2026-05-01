import { calculateTotalCyclesForWorkday, getWorkdayBounds } from "./scheduleService";
import type { FocusRestSettings } from "../types/settings";
import type {
  PostponeBreakResult,
  TimerEngineState,
  TimerStateSnapshot,
} from "../types/timer";
import { addMinutes, clampNumber, minutesToMs } from "../utils/time";

export const POSTPONE_EDUCATIONAL_MESSAGE =
  "Ya pospusiste este descanso. Conviene tomarlo para sostener el rendimiento.";

export const POSTPONE_LIMIT_REACHED_MESSAGE =
  "Alcanzaste el máximo de posposición para este ciclo. Es buen momento para tomar el descanso.";

export function createIdleTimerState(now: number): TimerEngineState {
  return {
    currentState: "IDLE",
    cycleIndex: 0,
    workStartedAt: null,
    plannedBreakStartAt: null,
    postponedMinutesUsed: 0,
    lastUpdatedAt: now,
  };
}

export function startTimerForWorkday(
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  const bounds = getWorkdayBounds(settings, now);

  if (now < bounds.startAt) {
    return createIdleTimerState(now);
  }

  if (now >= bounds.endAt) {
    return createDayFinishedState(now);
  }

  return advanceTimerState(
    {
      currentState: "WORK_RUNNING",
      cycleIndex: 1,
      workStartedAt: bounds.startAt,
      plannedBreakStartAt: addMinutes(
        bounds.startAt,
        settings.workDurationMinutes,
      ),
      postponedMinutesUsed: 0,
      lastUpdatedAt: now,
    },
    settings,
    now,
  );
}

export function advanceTimerState(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  const bounds = getWorkdayBounds(settings, now);

  if (now >= bounds.endAt) {
    return createDayFinishedState(now);
  }

  if (state.currentState === "EMERGENCY_PAUSED") {
    return {
      ...state,
      lastUpdatedAt: now,
    };
  }

  if (now < bounds.startAt) {
    return {
      ...createIdleTimerState(now),
      lastUpdatedAt: now,
    };
  }

  let nextState = ensureActiveCycleState(state, settings, now);

  while (nextState.workStartedAt !== null && nextState.plannedBreakStartAt !== null) {
    const breakStartedAt =
      nextState.breakStartedAt ??
      (now >= nextState.plannedBreakStartAt
        ? nextState.plannedBreakStartAt
        : undefined);

    if (breakStartedAt !== undefined) {
      const breakEndsAt = addMinutes(
        breakStartedAt,
        settings.breakDurationMinutes,
      );

      if (now < breakEndsAt) {
        return {
          ...nextState,
          currentState: "BREAK_RUNNING",
          breakStartedAt,
          lastUpdatedAt: now,
        };
      }

      const followingWorkStartedAt = breakEndsAt;

      if (followingWorkStartedAt >= bounds.endAt) {
        return createDayFinishedState(now);
      }

      nextState = {
        currentState: "WORK_RUNNING",
        cycleIndex: nextState.cycleIndex + 1,
        workStartedAt: followingWorkStartedAt,
        plannedBreakStartAt: addMinutes(
          followingWorkStartedAt,
          settings.workDurationMinutes,
        ),
        postponedMinutesUsed: 0,
        lastUpdatedAt: now,
      };

      continue;
    }

    const warningStartAt = addMinutes(
      nextState.plannedBreakStartAt,
      -settings.breakWarningMinutes,
    );
    const shouldShowWarning =
      settings.breakWarningMinutes > 0 && now >= warningStartAt;

    return {
      ...nextState,
      currentState: shouldShowWarning
        ? "BREAK_WARNING"
        : nextState.currentState === "BREAK_POSTPONED"
          ? "BREAK_POSTPONED"
          : "WORK_RUNNING",
      lastUpdatedAt: now,
    };
  }

  return startTimerForWorkday(settings, now);
}

export function canPostponeBreak(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): boolean {
  const advancedState = advanceTimerState(state, settings, now);

  return (
    (advancedState.currentState === "BREAK_WARNING" ||
      advancedState.currentState === "BREAK_POSTPONED") &&
    advancedState.plannedBreakStartAt !== null &&
    now < advancedState.plannedBreakStartAt &&
    advancedState.postponedMinutesUsed < settings.maxPostponeMinutesPerCycle
  );
}

export function postponeBreak(
  state: TimerEngineState,
  settings: FocusRestSettings,
  requestedMinutes: number,
  now: number,
): PostponeBreakResult {
  const advancedState = advanceTimerState(state, settings, now);

  if (
    !canPostponeBreak(advancedState, settings, now) ||
    advancedState.plannedBreakStartAt === null ||
    requestedMinutes <= 0
  ) {
    return {
      state: advancedState,
      postponedMinutesAdded: 0,
      canPostpone: canPostponeBreak(advancedState, settings, now),
      message: getPostponeMessage(advancedState, settings),
    };
  }

  const remainingPostponeMinutes =
    settings.maxPostponeMinutesPerCycle - advancedState.postponedMinutesUsed;
  const postponedMinutesAdded = clampNumber(
    requestedMinutes,
    0,
    remainingPostponeMinutes,
  );
  const postponedMinutesUsed =
    advancedState.postponedMinutesUsed + postponedMinutesAdded;
  const nextState: TimerEngineState = {
    ...advancedState,
    currentState: "BREAK_POSTPONED",
    plannedBreakStartAt: addMinutes(
      advancedState.plannedBreakStartAt,
      postponedMinutesAdded,
    ),
    breakStartedAt: undefined,
    postponedMinutesUsed,
    lastUpdatedAt: now,
  };

  return {
    state: nextState,
    postponedMinutesAdded,
    canPostpone: canPostponeBreak(nextState, settings, now),
    message: getPostponeMessage(nextState, settings),
  };
}

export function pauseBreakForEmergency(
  state: TimerEngineState,
  settings: FocusRestSettings,
  reason: string | undefined,
  now: number,
): TimerEngineState {
  if (state.currentState !== "BREAK_RUNNING") {
    return {
      ...state,
      lastUpdatedAt: now,
    };
  }

  return {
    ...state,
    currentState: "EMERGENCY_PAUSED",
    emergencyReason: reason,
    emergencyPausedRemainingMs: getTimeRemainingInState(state, settings, now),
    lastUpdatedAt: now,
  };
}

export function resumeBreakAfterEmergency(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  if (state.currentState !== "EMERGENCY_PAUSED") {
    return {
      ...state,
      lastUpdatedAt: now,
    };
  }

  const totalBreakMs = minutesToMs(settings.breakDurationMinutes);
  const remainingMs = clampNumber(
    state.emergencyPausedRemainingMs ?? totalBreakMs,
    0,
    totalBreakMs,
  );
  const elapsedBeforePauseMs = totalBreakMs - remainingMs;
  const breakStartedAt = now - elapsedBeforePauseMs;

  return {
    ...state,
    currentState: "BREAK_RUNNING",
    breakStartedAt,
    emergencyPausedRemainingMs: undefined,
    lastUpdatedAt: now,
  };
}

export function finishEmergencyBreak(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  if (state.currentState !== "EMERGENCY_PAUSED") {
    return {
      ...state,
      lastUpdatedAt: now,
    };
  }

  const bounds = getWorkdayBounds(settings, now);

  if (now >= bounds.endAt) {
    return createDayFinishedState(now);
  }

  return {
    currentState: "WORK_RUNNING",
    cycleIndex: state.cycleIndex + 1,
    workStartedAt: now,
    plannedBreakStartAt: addMinutes(now, settings.workDurationMinutes),
    postponedMinutesUsed: 0,
    lastUpdatedAt: now,
  };
}

export function getTimerStateSnapshot(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): TimerStateSnapshot {
  const advancedState = advanceTimerState(state, settings, now);

  return {
    ...advancedState,
    canPostpone: canPostponeBreak(advancedState, settings, now),
    timeRemainingMs: getTimeRemainingInState(advancedState, settings, now),
    totalCycles: calculateTotalCyclesForWorkday(settings, now),
    postponeMessage: getPostponeMessage(advancedState, settings),
  };
}

export function getTimeRemainingInState(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): number {
  const bounds = getWorkdayBounds(settings, now);

  if (state.currentState === "IDLE") {
    return Math.max(0, bounds.startAt - now);
  }

  if (state.currentState === "DAY_FINISHED") {
    return 0;
  }

  if (
    state.currentState === "BREAK_RUNNING" ||
    state.currentState === "EMERGENCY_PAUSED"
  ) {
    if (state.currentState === "EMERGENCY_PAUSED") {
      return Math.max(0, state.emergencyPausedRemainingMs ?? 0);
    }

    const breakStartedAt = state.breakStartedAt ?? state.plannedBreakStartAt;

    return breakStartedAt === null || breakStartedAt === undefined
      ? 0
      : Math.max(0, addMinutes(breakStartedAt, settings.breakDurationMinutes) - now);
  }

  if (state.plannedBreakStartAt === null) {
    return 0;
  }

  return Math.max(0, state.plannedBreakStartAt - now);
}

export function getPostponeMessage(
  state: TimerEngineState,
  settings: FocusRestSettings,
): string | undefined {
  if (state.postponedMinutesUsed >= settings.maxPostponeMinutesPerCycle) {
    return POSTPONE_LIMIT_REACHED_MESSAGE;
  }

  if (state.postponedMinutesUsed > 0) {
    return POSTPONE_EDUCATIONAL_MESSAGE;
  }

  return undefined;
}

function ensureActiveCycleState(
  state: TimerEngineState,
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  if (
    state.currentState !== "IDLE" &&
    state.currentState !== "DAY_FINISHED" &&
    state.workStartedAt !== null &&
    state.plannedBreakStartAt !== null
  ) {
    return {
      ...state,
      lastUpdatedAt: now,
    };
  }

  const bounds = getWorkdayBounds(settings, now);

  return {
    currentState: "WORK_RUNNING",
    cycleIndex: 1,
    workStartedAt: bounds.startAt,
    plannedBreakStartAt: addMinutes(bounds.startAt, settings.workDurationMinutes),
    postponedMinutesUsed: 0,
    lastUpdatedAt: now,
  };
}

function createDayFinishedState(now: number): TimerEngineState {
  return {
    currentState: "DAY_FINISHED",
    cycleIndex: 0,
    workStartedAt: null,
    plannedBreakStartAt: null,
    postponedMinutesUsed: 0,
    lastUpdatedAt: now,
  };
}
