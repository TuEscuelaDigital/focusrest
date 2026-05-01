import { describe, expect, it } from "vitest";
import { DEFAULT_FOCUSREST_SETTINGS } from "../services/settingsService";
import type { FocusRestSettings } from "../types/settings";
import { validateFocusRestSettings } from "./validation";

function settingsWith(
  overrides: Partial<FocusRestSettings>,
): FocusRestSettings {
  return {
    ...DEFAULT_FOCUSREST_SETTINGS,
    ...overrides,
  };
}

describe("validateFocusRestSettings", () => {
  it("accepts the default settings", () => {
    const result = validateFocusRestSettings(DEFAULT_FOCUSREST_SETTINGS);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("rejects an invalid workdayStart format", () => {
    const result = validateFocusRestSettings(
      settingsWith({ workdayStart: "9:00" }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.workdayStart).toBe("Usa formato HH:mm.");
  });

  it("rejects an invalid workdayEnd format", () => {
    const result = validateFocusRestSettings(
      settingsWith({ workdayEnd: "18.00" }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.workdayEnd).toBe("Usa formato HH:mm.");
  });

  it("rejects workdayEnd when it is before workdayStart", () => {
    const result = validateFocusRestSettings(
      settingsWith({ workdayStart: "18:00", workdayEnd: "09:00" }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.workdayEnd).toBe(
      "Debe ser posterior al inicio de jornada.",
    );
  });

  it("rejects workdayEnd when it equals workdayStart", () => {
    const result = validateFocusRestSettings(
      settingsWith({ workdayStart: "09:00", workdayEnd: "09:00" }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.workdayEnd).toBe(
      "Debe ser posterior al inicio de jornada.",
    );
  });

  it("rejects workDurationMinutes lower than 5", () => {
    const result = validateFocusRestSettings(
      settingsWith({ workDurationMinutes: 4 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.workDurationMinutes).toBe(
      "Debe ser mayor o igual a 5 minutos.",
    );
  });

  it("rejects breakDurationMinutes lower than 1", () => {
    const result = validateFocusRestSettings(
      settingsWith({ breakDurationMinutes: 0 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.breakDurationMinutes).toBe(
      "Debe ser mayor o igual a 1 minuto.",
    );
  });

  it("rejects breakWarningMinutes lower than 0", () => {
    const result = validateFocusRestSettings(
      settingsWith({ breakWarningMinutes: -1 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.breakWarningMinutes).toBe(
      "Debe ser mayor o igual a 0.",
    );
  });

  it("rejects breakWarningMinutes equal to workDurationMinutes", () => {
    const result = validateFocusRestSettings(
      settingsWith({ breakWarningMinutes: 50, workDurationMinutes: 50 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.breakWarningMinutes).toBe(
      "Debe ser menor que la duración del bloque de trabajo.",
    );
  });

  it("rejects breakWarningMinutes greater than workDurationMinutes", () => {
    const result = validateFocusRestSettings(
      settingsWith({ breakWarningMinutes: 51, workDurationMinutes: 50 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.breakWarningMinutes).toBe(
      "Debe ser menor que la duración del bloque de trabajo.",
    );
  });

  it("rejects maxPostponeMinutesPerCycle lower than 0", () => {
    const result = validateFocusRestSettings(
      settingsWith({ maxPostponeMinutesPerCycle: -1 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.maxPostponeMinutesPerCycle).toBe(
      "Debe ser mayor o igual a 0.",
    );
  });

  it("rejects maxPostponeMinutesPerCycle greater than 30", () => {
    const result = validateFocusRestSettings(
      settingsWith({ maxPostponeMinutesPerCycle: 31 }),
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.maxPostponeMinutesPerCycle).toBe(
      "No debe superar 30 minutos.",
    );
  });

  it("accepts breakWarningMinutes equal to 0", () => {
    const result = validateFocusRestSettings(
      settingsWith({ breakWarningMinutes: 0 }),
    );

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it("accepts maxPostponeMinutesPerCycle equal to 0", () => {
    const result = validateFocusRestSettings(
      settingsWith({ maxPostponeMinutesPerCycle: 0 }),
    );

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});
