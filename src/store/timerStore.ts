import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createIdleTimerState,
  finishEmergencyBreak,
  getTimerStateSnapshot,
  pauseBreakForEmergency,
  postponeBreak,
  resumeBreakAfterEmergency,
  startTimerForWorkday,
} from "../services/timerService";
import { calculateTotalCyclesForWorkday } from "../services/scheduleService";
import type { FocusRestSettings } from "../types/settings";
import type { TimerEngineState, TimerStateSnapshot } from "../types/timer";
import { addMinutes } from "../utils/time";

const TIMER_REFRESH_INTERVAL_MS = 1000;
const DEFAULT_POSTPONE_MINUTES = 5;

export type TimerStore = {
  breakProgressPercent: number;
  snapshot: TimerStateSnapshot;
  statusView: TimerStatusView;
  isJourneyActive: boolean;
  startJourney: () => void;
  stopJourney: () => void;
  refreshTimer: () => void;
  postponeCurrentBreak: () => void;
  suspendBreakForEmergency: (reason?: string) => void;
  resumeEmergencyBreak: () => void;
  finishEmergencyBreakAndReturnToWork: () => void;
  forceBreakForDev: () => void;
};

export type TimerStatusView = {
  label: string;
  description: string;
  shouldShowRemainingTime: boolean;
  remainingTimeLabel?: string;
};

export function useTimerStore(settings: FocusRestSettings): TimerStore {
  const [timerState, setTimerState] = useState<TimerEngineState>(() =>
    createIdleTimerState(Date.now()),
  );
  const [isJourneyActive, setIsJourneyActive] = useState(false);

  const refreshTimer = useCallback(() => {
    if (!isJourneyActive) {
      setTimerState(createIdleTimerState(Date.now()));
      return;
    }

    setTimerState((currentState) =>
      getTimerStateSnapshot(currentState, settings, Date.now()),
    );
  }, [isJourneyActive, settings]);

  useEffect(() => {
    if (!isJourneyActive) {
      return;
    }

    const intervalId = window.setInterval(
      refreshTimer,
      TIMER_REFRESH_INTERVAL_MS,
    );

    return () => window.clearInterval(intervalId);
  }, [isJourneyActive, refreshTimer]);

  const snapshot = useMemo(
    () =>
      isJourneyActive
        ? getTimerStateSnapshot(timerState, settings, Date.now())
        : createInactiveTimerSnapshot(settings, Date.now()),
    [isJourneyActive, settings, timerState],
  );

  const startJourney = useCallback(() => {
    const now = Date.now();

    setIsJourneyActive(true);
    setTimerState(startTimerForWorkday(settings, now));
  }, [settings]);

  const stopJourney = useCallback(() => {
    setIsJourneyActive(false);
    setTimerState(createIdleTimerState(Date.now()));
  }, []);

  const postponeCurrentBreak = useCallback(() => {
    if (!isJourneyActive) {
      return;
    }

    setTimerState((currentState) => {
      const result = postponeBreak(
        currentState,
        settings,
        DEFAULT_POSTPONE_MINUTES,
        Date.now(),
      );

      return result.state;
    });
  }, [isJourneyActive, settings]);

  const suspendBreakForEmergency = useCallback(
    (reason?: string) => {
      if (!isJourneyActive) {
        return;
      }

      setTimerState((currentState) =>
        pauseBreakForEmergency(
          currentState,
          settings,
          normalizeEmergencyReason(reason),
          Date.now(),
        ),
      );
    },
    [isJourneyActive, settings],
  );

  const resumeEmergencyBreak = useCallback(() => {
    if (!isJourneyActive) {
      return;
    }

    setTimerState((currentState) =>
      resumeBreakAfterEmergency(currentState, settings, Date.now()),
    );
  }, [isJourneyActive, settings]);

  const finishEmergencyBreakAndReturnToWork = useCallback(() => {
    if (!isJourneyActive) {
      return;
    }

    setTimerState((currentState) =>
      finishEmergencyBreak(currentState, settings, Date.now()),
    );
  }, [isJourneyActive, settings]);

  const forceBreakForDev = useCallback(() => {
    const now = Date.now();

    setIsJourneyActive(true);
    setTimerState(createDevBreakTimerState(settings, now));
  }, [settings]);

  return {
    breakProgressPercent: getBreakProgressPercent(snapshot, settings),
    snapshot,
    statusView: getTimerStatusView(snapshot, isJourneyActive),
    isJourneyActive,
    startJourney,
    stopJourney,
    refreshTimer,
    postponeCurrentBreak,
    suspendBreakForEmergency,
    resumeEmergencyBreak,
    finishEmergencyBreakAndReturnToWork,
    forceBreakForDev,
  };
}

// DEV ONLY: temporary helper for visual testing. Remove before release.
export function createDevBreakTimerState(
  settings: FocusRestSettings,
  now: number,
): TimerEngineState {
  const plannedBreakStartAt = now;

  return {
    currentState: "BREAK_RUNNING",
    cycleIndex: 1,
    workStartedAt: addMinutes(plannedBreakStartAt, -settings.workDurationMinutes),
    plannedBreakStartAt,
    breakStartedAt: plannedBreakStartAt,
    postponedMinutesUsed: 0,
    lastUpdatedAt: now,
  };
}

export function getTimerStatusView(
  snapshot: TimerStateSnapshot,
  isJourneyActive: boolean,
): TimerStatusView {
  if (!isJourneyActive || snapshot.currentState === "IDLE") {
    return {
      label: "IDLE",
      description: "La jornada no está activa.",
      shouldShowRemainingTime: false,
    };
  }

  if (snapshot.currentState === "WORK_RUNNING") {
    return {
      label: "Jornada activa",
      description:
        "FocusRest está funcionando en segundo plano. El próximo aviso aparecerá según tu configuración.",
      shouldShowRemainingTime: false,
    };
  }

  if (snapshot.currentState === "BREAK_WARNING") {
    return {
      label: "Aviso de descanso",
      description:
        "El descanso está por comenzar. El overlay no intrusivo se conectará en una fase posterior.",
      shouldShowRemainingTime: true,
      remainingTimeLabel: formatTimerRemaining(snapshot.timeRemainingMs),
    };
  }

  if (snapshot.currentState === "BREAK_POSTPONED") {
    return {
      label: "Descanso pospuesto",
      description:
        "El descanso fue retrasado dentro del límite permitido para este ciclo.",
      shouldShowRemainingTime: true,
      remainingTimeLabel: formatTimerRemaining(snapshot.timeRemainingMs),
    };
  }

  if (snapshot.currentState === "BREAK_RUNNING") {
    return {
      label: "Descanso activo",
      description:
        "El descanso está activo. La pantalla fullscreen se conectará en una fase posterior.",
      shouldShowRemainingTime: true,
      remainingTimeLabel: formatTimerRemaining(snapshot.timeRemainingMs),
    };
  }

  if (snapshot.currentState === "EMERGENCY_PAUSED") {
    return {
      label: "Descanso suspendido por emergencia",
      description:
        "Si la urgencia ya terminó, te recomendamos retomar el descanso para reducir fatiga y sostener mejor tu rendimiento.",
      shouldShowRemainingTime: true,
      remainingTimeLabel: formatTimerRemaining(snapshot.timeRemainingMs),
    };
  }

  return {
    label: "Jornada terminada",
    description: "La jornada configurada ya finalizó.",
    shouldShowRemainingTime: false,
  };
}

export function createInactiveTimerSnapshot(
  settings: FocusRestSettings,
  now: number,
): TimerStateSnapshot {
  return {
    ...createIdleTimerState(now),
    canPostpone: false,
    timeRemainingMs: 0,
    totalCycles: calculateTotalCyclesForWorkday(settings, now),
  };
}

export function getBreakProgressPercent(
  snapshot: TimerStateSnapshot,
  settings: FocusRestSettings,
): number {
  if (snapshot.currentState !== "BREAK_RUNNING") {
    return 0;
  }

  const totalBreakMs = settings.breakDurationMinutes * 60 * 1000;

  if (totalBreakMs <= 0) {
    return 0;
  }

  const elapsedMs = totalBreakMs - snapshot.timeRemainingMs;
  const progress = (elapsedMs / totalBreakMs) * 100;

  return Math.min(Math.max(progress, 0), 100);
}

export function normalizeEmergencyReason(reason: string | undefined): string | undefined {
  const normalizedReason = reason?.trim();

  return normalizedReason ? normalizedReason : undefined;
}

export function formatTimerRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}
