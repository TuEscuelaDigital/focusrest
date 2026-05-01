import { useState } from "react";

type EmergencyModalProps = {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: (reason?: string) => void;
};

export function EmergencyModal({
  isOpen,
  onCancel,
  onConfirm,
}: EmergencyModalProps) {
  const [reason, setReason] = useState("");
  const [hasConfirmed, setHasConfirmed] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleConfirm = () => {
    if (hasConfirmed) {
      return;
    }

    setHasConfirmed(true);
    onConfirm(reason);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-[var(--fr-bg)]/78 px-4 backdrop-blur-sm">
      <section
        aria-modal="true"
        className="fr-card w-full max-w-lg rounded-[28px] p-6"
        role="dialog"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose-200">
          Confirmación requerida
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-[var(--fr-text-strong)]">
          ¿Suspender el descanso?
        </h2>
        <p className="fr-muted-strong mt-4 text-sm leading-6">
          Si no es realmente urgente, te recomendamos respetar este descanso.
          Tomarlo puede ayudarte a reducir fatiga y sostener mejor tu
          rendimiento.
        </p>

        <label
          className="mt-5 block text-sm font-medium text-[var(--fr-text)]"
          htmlFor="emergency-reason"
        >
          Motivo opcional
        </label>
        <textarea
          className="fr-input mt-2 min-h-28 w-full resize-none rounded-2xl px-3 py-2 text-sm"
          id="emergency-reason"
          onChange={(event) => setReason(event.target.value)}
          placeholder="Ejemplo: llamada urgente, reunión imprevista..."
          value={reason}
        />

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="fr-button-primary rounded-2xl px-4 py-2.5 text-sm font-semibold"
            onClick={onCancel}
            type="button"
          >
            Volver al descanso
          </button>
          <button
            className="rounded-2xl border border-rose-300/40 px-4 py-2.5 text-sm font-semibold text-rose-100 transition hover:bg-rose-300/10 disabled:cursor-not-allowed disabled:border-[var(--fr-border)] disabled:text-[var(--fr-muted)]"
            disabled={hasConfirmed}
            onClick={handleConfirm}
            type="button"
          >
            Suspender por emergencia
          </button>
        </div>
      </section>
    </div>
  );
}
