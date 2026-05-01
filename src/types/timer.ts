export type PomodoroState =
  | "IDLE"
  | "WORK_RUNNING"
  | "BREAK_WARNING"
  | "BREAK_RUNNING"
  | "BREAK_POSTPONED"
  | "EMERGENCY_PAUSED"
  | "DAY_FINISHED";

export type TimerEngineState = {
  currentState: PomodoroState;
  cycleIndex: number;
  workStartedAt: number | null;
  plannedBreakStartAt: number | null;
  breakStartedAt?: number;
  emergencyPausedRemainingMs?: number;
  postponedMinutesUsed: number;
  emergencyReason?: string;
  lastUpdatedAt: number;
};

export type TimerStateSnapshot = TimerEngineState & {
  canPostpone: boolean;
  timeRemainingMs: number;
  totalCycles: number;
  postponeMessage?: string;
};

export type PostponeBreakResult = {
  state: TimerEngineState;
  postponedMinutesAdded: number;
  canPostpone: boolean;
  message?: string;
};
