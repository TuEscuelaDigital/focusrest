import { useEffect, useState } from "react";

type BreakWarningOverlayProps = {
  canPostpone: boolean;
  isVisible: boolean;
  onPostpone: () => void;
  postponeMessage?: string;
  remainingTimeLabel: string;
};

export function BreakWarningOverlay({
  canPostpone,
  isVisible,
  onPostpone,
  postponeMessage,
  remainingTimeLabel,
}: BreakWarningOverlayProps) {
  const [isHiddenByUser, setIsHiddenByUser] = useState(false);

  useEffect(() => {
    if (!isVisible) {
      setIsHiddenByUser(false);
    }
  }, [isVisible]);

  if (!isVisible || isHiddenByUser) {
    return null;
  }

  return (
    <aside className="pointer-events-none fixed left-0 right-0 top-4 z-50 flex justify-center px-4">
      <div className="fr-card pointer-events-auto w-full max-w-3xl rounded-2xl p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--fr-mint)]">
              Aviso de descanso
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[var(--fr-text-strong)]">
              El descanso comienza en{" "}
              <span className="tabular-nums text-[var(--fr-mint)]">
                {remainingTimeLabel}
              </span>
            </h2>
            <p className="fr-muted-strong mt-1 text-sm leading-6">
              Podés cerrar una tarea puntual, pero conviene respetar el
              descanso.
            </p>
          </div>

          <button
            aria-label="Ocultar aviso"
            className="fr-button-secondary rounded-xl px-2.5 py-1 text-sm font-semibold"
            onClick={() => setIsHiddenByUser(true)}
            type="button"
          >
            X
          </button>
        </div>

        {postponeMessage && (
          <p className="mt-3 rounded-md border border-amber-300/20 bg-amber-300/10 px-3 py-2 text-sm leading-6 text-amber-100">
            {postponeMessage}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="h-px min-w-36 flex-1 bg-[var(--fr-border-strong)]" />

          <div className="flex items-center gap-2">
            <button
              className="fr-button-secondary rounded-xl px-3 py-2 text-sm font-semibold"
              onClick={() => setIsHiddenByUser(true)}
              type="button"
            >
              Ocultar aviso
            </button>
            <button
              className="fr-button-primary rounded-xl px-3 py-2 text-sm font-semibold"
              disabled={!canPostpone}
              onClick={onPostpone}
              type="button"
            >
              Posponer
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
