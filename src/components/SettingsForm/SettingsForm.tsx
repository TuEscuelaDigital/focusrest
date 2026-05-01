import { useEffect, useState } from "react";
import type { SaveSettingsResult } from "../../services/settingsService";
import type { FocusRestSettings } from "../../types/settings";
import {
  type SettingsValidationErrors,
  validateFocusRestSettings,
} from "../../utils/validation";

type SettingsFormProps = {
  initialSettings: FocusRestSettings;
  onSave: (settings: FocusRestSettings) => SaveSettingsResult;
};

type SettingsField = keyof FocusRestSettings;

const numberFields: SettingsField[] = [
  "workDurationMinutes",
  "breakDurationMinutes",
  "breakWarningMinutes",
  "maxPostponeMinutesPerCycle",
];

export function SettingsForm({ initialSettings, onSave }: SettingsFormProps) {
  const [draft, setDraft] = useState<FocusRestSettings>(initialSettings);
  const [errors, setErrors] = useState<SettingsValidationErrors>({});
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    setDraft(initialSettings);
  }, [initialSettings]);

  function updateField(field: SettingsField, value: string | boolean) {
    setSavedMessage("");
    setDraft((currentDraft) => {
      const nextDraft = {
        ...currentDraft,
        [field]: numberFields.includes(field) ? Number(value) : value,
      };

      setErrors(validateFocusRestSettings(nextDraft).errors);
      return nextDraft;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = onSave(draft);
    setErrors(result.errors);

    if (result.isValid) {
      setSavedMessage("Configuración guardada correctamente.");
    } else {
      setSavedMessage("");
    }
  }

  return (
    <form
      className="fr-card rounded-[30px] p-[clamp(1rem,2.5vw,1.5rem)]"
      onSubmit={handleSubmit}
    >
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--fr-mint)]">
          Configuración general
        </p>
        <h2 className="mt-2 text-2xl font-black text-[var(--fr-text-strong)]">
          Rutina de FocusRest
        </h2>
        <p className="fr-muted-strong mt-2 text-sm leading-6">
          Definí el marco de la jornada y los límites del ciclo de descanso.
        </p>
      </div>

      <div className="space-y-4">
        <section className="fr-panel rounded-[24px] p-4">
          <SectionHeader
            eyebrow="Jornada laboral"
            title="Horario de actividad"
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <TextField
              error={errors.workdayStart}
              label="Inicio de jornada"
              name="workdayStart"
              onChange={(value) => updateField("workdayStart", value)}
              type="time"
              value={draft.workdayStart}
            />
            <TextField
              error={errors.workdayEnd}
              label="Fin de jornada"
              name="workdayEnd"
              onChange={(value) => updateField("workdayEnd", value)}
              type="time"
              value={draft.workdayEnd}
            />
          </div>
        </section>

        <section className="fr-panel rounded-[24px] p-4">
          <SectionHeader
            eyebrow="Ciclos"
            title="Trabajo, descanso y aviso"
          />
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <TextField
              error={errors.workDurationMinutes}
              label="Bloque de trabajo"
              min={5}
              name="workDurationMinutes"
              onChange={(value) => updateField("workDurationMinutes", value)}
              suffix="minutos"
              type="number"
              value={String(draft.workDurationMinutes)}
            />
            <TextField
              error={errors.breakDurationMinutes}
              label="Descanso"
              min={1}
              name="breakDurationMinutes"
              onChange={(value) => updateField("breakDurationMinutes", value)}
              suffix="minutos"
              type="number"
              value={String(draft.breakDurationMinutes)}
            />
            <TextField
              error={errors.breakWarningMinutes}
              label="Aviso previo"
              min={0}
              name="breakWarningMinutes"
              onChange={(value) => updateField("breakWarningMinutes", value)}
              suffix="minutos antes"
              type="number"
              value={String(draft.breakWarningMinutes)}
            />
            <TextField
              error={errors.maxPostponeMinutesPerCycle}
              label="Máximo de posposición"
              max={30}
              min={0}
              name="maxPostponeMinutesPerCycle"
              onChange={(value) =>
                updateField("maxPostponeMinutesPerCycle", value)
              }
              suffix="minutos por ciclo"
              type="number"
              value={String(draft.maxPostponeMinutesPerCycle)}
            />
          </div>
        </section>

        <section className="fr-panel rounded-[24px] p-4">
          <SectionHeader
            eyebrow="Comportamiento"
            title="Preferencias de la app"
          />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <CheckboxField
              checked={draft.launchOnStartup}
              description="Solo guarda la preferencia. La integración nativa se agregará después."
              label="Iniciar con Windows"
              name="launchOnStartup"
              onChange={(checked) => updateField("launchOnStartup", checked)}
            />
            <CheckboxField
              checked={draft.minimizeToTrayDuringWork}
              description="Solo guarda la preferencia. La bandeja se implementará en otra fase."
              label="Minimizar al tray durante trabajo"
              name="minimizeToTrayDuringWork"
              onChange={(checked) =>
                updateField("minimizeToTrayDuringWork", checked)
              }
            />
          </div>
        </section>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          className="fr-button-primary rounded-2xl px-6 py-3 text-sm font-black"
          type="submit"
        >
          Guardar configuración
        </button>
        {savedMessage ? (
          <p className="text-sm font-semibold text-[var(--fr-mint)]">
            {savedMessage}
          </p>
        ) : null}
      </div>
    </form>
  );
}

type TextFieldProps = {
  error?: string;
  label: string;
  max?: number;
  min?: number;
  name: string;
  onChange: (value: string) => void;
  suffix?: string;
  type: "number" | "time";
  value: string;
};

function TextField({
  error,
  label,
  max,
  min,
  name,
  onChange,
  suffix,
  type,
  value,
}: TextFieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[var(--fr-text)]">
        {label}
      </span>
      <div className="flex items-center gap-3">
        <input
          className="fr-input min-h-11 w-full rounded-2xl px-4 py-2"
          max={max}
          min={min}
          name={name}
          onChange={(event) => onChange(event.currentTarget.value)}
          type={type}
          value={value}
        />
        {suffix ? (
          <span className="fr-muted-strong shrink-0 text-sm">{suffix}</span>
        ) : null}
      </div>
      {error ? <p className="mt-2 text-sm text-rose-300">{error}</p> : null}
    </label>
  );
}

type CheckboxFieldProps = {
  checked: boolean;
  description: string;
  label: string;
  name: string;
  onChange: (checked: boolean) => void;
};

function CheckboxField({
  checked,
  description,
  label,
  name,
  onChange,
}: CheckboxFieldProps) {
  return (
    <label className="fr-panel flex gap-3 rounded-2xl p-4 transition hover:border-[var(--fr-border-strong)]">
      <input
        checked={checked}
        className="mt-1 h-4 w-4 rounded border-white/20 bg-black/40 text-[var(--fr-mint)]"
        name={name}
        onChange={(event) => onChange(event.currentTarget.checked)}
        type="checkbox"
      />
      <span>
        <span className="block text-sm font-semibold text-[var(--fr-text-strong)]">
          {label}
        </span>
        <span className="fr-muted-strong mt-1 block text-sm leading-6">
          {description}
        </span>
      </span>
    </label>
  );
}

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
};

function SectionHeader({ eyebrow, title }: SectionHeaderProps) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--fr-mint)]/80">
        {eyebrow}
      </p>
      <h3 className="mt-1 text-lg font-black text-[var(--fr-text-strong)]">
        {title}
      </h3>
    </div>
  );
}
