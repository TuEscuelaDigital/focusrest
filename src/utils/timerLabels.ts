import type { PomodoroState } from "../types/timer";

export type TimerStateLabel = {
  title: string;
  description: string;
};

const TIMER_STATE_LABELS: Record<PomodoroState, TimerStateLabel> = {
  IDLE: {
    title: "Jornada inactiva",
    description:
      "Configurá tu jornada e iniciá FocusRest cuando quieras empezar.",
  },
  WORK_RUNNING: {
    title: "Jornada en curso",
    description:
      "FocusRest está acompañando tu bloque de trabajo en segundo plano. El próximo aviso aparecerá según tu configuración.",
  },
  BREAK_WARNING: {
    title: "Descanso próximo",
    description:
      "Tu descanso está por comenzar. Podés cerrar una tarea puntual antes de pausar.",
  },
  BREAK_RUNNING: {
    title: "Descanso activo",
    description:
      "Tomate este momento para recuperar energía antes de volver al trabajo.",
  },
  BREAK_POSTPONED: {
    title: "Descanso pospuesto",
    description:
      "Ya pospusiste este descanso. Conviene tomarlo para sostener tu rendimiento.",
  },
  EMERGENCY_PAUSED: {
    title: "Descanso suspendido",
    description:
      "Si la urgencia ya terminó, te recomendamos retomar el descanso.",
  },
  DAY_FINISHED: {
    title: "Jornada finalizada",
    description: "Completaste la jornada configurada para hoy.",
  },
};

export function getTimerStateLabel(state: PomodoroState): TimerStateLabel {
  return TIMER_STATE_LABELS[state];
}
