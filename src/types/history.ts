import type { PomodoroState } from "./timer";

export type FocusRestHistoryEvent = {
  id: string;
  occurredAt: string;
  state: PomodoroState;
  note?: string;
};
