import type { FocusRestSettings } from "../types/settings";
import {
  type SettingsValidationResult,
  validateFocusRestSettings,
} from "../utils/validation";

const SETTINGS_STORAGE_KEY = "focusrest.settings.v1";

export const DEFAULT_FOCUSREST_SETTINGS: FocusRestSettings = {
  workdayStart: "09:00",
  workdayEnd: "18:00",
  workDurationMinutes: 50,
  breakDurationMinutes: 10,
  breakWarningMinutes: 5,
  maxPostponeMinutesPerCycle: 15,
  launchOnStartup: false,
  minimizeToTrayDuringWork: true,
};

export type SaveSettingsResult = SettingsValidationResult;

export function loadFocusRestSettings(): FocusRestSettings {
  if (!isBrowserStorageAvailable()) {
    return DEFAULT_FOCUSREST_SETTINGS;
  }

  const rawSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
  if (!rawSettings) {
    return DEFAULT_FOCUSREST_SETTINGS;
  }

  try {
    const parsedSettings = JSON.parse(rawSettings) as Partial<FocusRestSettings>;
    const settings = normalizeSettings(parsedSettings);
    const validation = validateFocusRestSettings(settings);

    return validation.isValid ? settings : DEFAULT_FOCUSREST_SETTINGS;
  } catch {
    return DEFAULT_FOCUSREST_SETTINGS;
  }
}

export function saveFocusRestSettings(
  settings: FocusRestSettings,
): SaveSettingsResult {
  const validation = validateFocusRestSettings(settings);

  if (!validation.isValid) {
    return validation;
  }

  if (isBrowserStorageAvailable()) {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }

  return validation;
}

function normalizeSettings(
  settings: Partial<FocusRestSettings>,
): FocusRestSettings {
  return {
    ...DEFAULT_FOCUSREST_SETTINGS,
    ...settings,
    workDurationMinutes: Number(
      settings.workDurationMinutes ??
        DEFAULT_FOCUSREST_SETTINGS.workDurationMinutes,
    ),
    breakDurationMinutes: Number(
      settings.breakDurationMinutes ??
        DEFAULT_FOCUSREST_SETTINGS.breakDurationMinutes,
    ),
    breakWarningMinutes: Number(
      settings.breakWarningMinutes ??
        DEFAULT_FOCUSREST_SETTINGS.breakWarningMinutes,
    ),
    maxPostponeMinutesPerCycle: Number(
      settings.maxPostponeMinutesPerCycle ??
        DEFAULT_FOCUSREST_SETTINGS.maxPostponeMinutesPerCycle,
    ),
    launchOnStartup: Boolean(
      settings.launchOnStartup ?? DEFAULT_FOCUSREST_SETTINGS.launchOnStartup,
    ),
    minimizeToTrayDuringWork: Boolean(
      settings.minimizeToTrayDuringWork ??
        DEFAULT_FOCUSREST_SETTINGS.minimizeToTrayDuringWork,
    ),
  };
}

function isBrowserStorageAvailable(): boolean {
  return typeof window !== "undefined" && "localStorage" in window;
}
