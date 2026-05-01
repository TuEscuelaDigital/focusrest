import { describe, expect, it } from "vitest";
import { getTimerStateLabel } from "./timerLabels";
import type { PomodoroState } from "../types/timer";

const EXPECTED_LABELS: Record<PomodoroState, string> = {
  IDLE: "Jornada inactiva",
  WORK_RUNNING: "Jornada en curso",
  BREAK_WARNING: "Descanso próximo",
  BREAK_RUNNING: "Descanso activo",
  BREAK_POSTPONED: "Descanso pospuesto",
  EMERGENCY_PAUSED: "Descanso suspendido",
  DAY_FINISHED: "Jornada finalizada",
};

describe("timerLabels", () => {
  it("maps timer states to human Spanish titles", () => {
    for (const [state, title] of Object.entries(EXPECTED_LABELS)) {
      expect(getTimerStateLabel(state as PomodoroState).title).toBe(title);
    }
  });

  it("does not expose enum values as descriptions", () => {
    expect(getTimerStateLabel("WORK_RUNNING").description).not.toContain(
      "WORK_RUNNING",
    );
  });
});
