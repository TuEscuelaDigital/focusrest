import type { FocusRestSettings } from "../types/settings";

export type SettingsValidationErrors = Partial<
  Record<keyof FocusRestSettings, string>
>;

export type SettingsValidationResult = {
  isValid: boolean;
  errors: SettingsValidationErrors;
};

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isTimeValue(value: string): boolean {
  return TIME_PATTERN.test(value);
}

export function timeValueToMinutes(value: string): number | null {
  if (!isTimeValue(value)) {
    return null;
  }

  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function validateFocusRestSettings(
  settings: FocusRestSettings,
): SettingsValidationResult {
  const errors: SettingsValidationErrors = {};
  const startMinutes = timeValueToMinutes(settings.workdayStart);
  const endMinutes = timeValueToMinutes(settings.workdayEnd);

  if (startMinutes === null) {
    errors.workdayStart = "Usa formato HH:mm.";
  }

  if (endMinutes === null) {
    errors.workdayEnd = "Usa formato HH:mm.";
  }

  if (
    startMinutes !== null &&
    endMinutes !== null &&
    endMinutes <= startMinutes
  ) {
    errors.workdayEnd = "Debe ser posterior al inicio de jornada.";
  }

  if (!Number.isFinite(settings.workDurationMinutes)) {
    errors.workDurationMinutes = "Ingresá un número válido.";
  } else if (settings.workDurationMinutes < 5) {
    errors.workDurationMinutes = "Debe ser mayor o igual a 5 minutos.";
  }

  if (!Number.isFinite(settings.breakDurationMinutes)) {
    errors.breakDurationMinutes = "Ingresá un número válido.";
  } else if (settings.breakDurationMinutes < 1) {
    errors.breakDurationMinutes = "Debe ser mayor o igual a 1 minuto.";
  }

  if (!Number.isFinite(settings.breakWarningMinutes)) {
    errors.breakWarningMinutes = "Ingresá un número válido.";
  } else if (settings.breakWarningMinutes < 0) {
    errors.breakWarningMinutes = "Debe ser mayor o igual a 0.";
  } else if (settings.breakWarningMinutes >= settings.workDurationMinutes) {
    errors.breakWarningMinutes =
      "Debe ser menor que la duración del bloque de trabajo.";
  }

  if (!Number.isFinite(settings.maxPostponeMinutesPerCycle)) {
    errors.maxPostponeMinutesPerCycle = "Ingresá un número válido.";
  } else if (settings.maxPostponeMinutesPerCycle < 0) {
    errors.maxPostponeMinutesPerCycle = "Debe ser mayor o igual a 0.";
  } else if (settings.maxPostponeMinutesPerCycle > 30) {
    errors.maxPostponeMinutesPerCycle = "No debe superar 30 minutos.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
