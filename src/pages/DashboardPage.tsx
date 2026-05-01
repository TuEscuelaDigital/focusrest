import type { TimerStatusView } from "../store/timerStore";
import type { TimerStateSnapshot } from "../types/timer";
import { getTimerStateLabel } from "../utils/timerLabels";
import horizontalLogoUrl from "../assets/branding/horizontal-logo.png";
import heroLogoUrl from "../assets/branding/logo2.png";

type DashboardPageProps = {
  isJourneyActive: boolean;
  onOpenSettings: () => void;
  onFinishEmergencyBreak: () => void;
  onForceBreakForDev: () => void;
  onPostponeBreak: () => void;
  onRefreshTimer: () => void;
  onResumeEmergencyBreak: () => void;
  onStartJourney: () => void;
  onStopJourney: () => void;
  snapshot: TimerStateSnapshot;
  statusView: TimerStatusView;
};

export function DashboardPage({
  isJourneyActive,
  onOpenSettings,
  onFinishEmergencyBreak,
  onForceBreakForDev,
  onPostponeBreak,
  onRefreshTimer,
  onResumeEmergencyBreak,
  onStartJourney,
  onStopJourney,
  snapshot,
  statusView,
}: DashboardPageProps) {
  const isEmergencyPaused = snapshot.currentState === "EMERGENCY_PAUSED";
  const timerStateLabel = getTimerStateLabel(snapshot.currentState);
  const canPostpone =
    isJourneyActive &&
    snapshot.canPostpone &&
    (snapshot.currentState === "BREAK_WARNING" ||
      snapshot.currentState === "BREAK_POSTPONED");

  return (
    <main className="fr-screen relative h-[100dvh] overflow-hidden">
      <div className="fr-screen-gradient pointer-events-none fixed inset-0" />
      <div className="fr-blob-mint pointer-events-none absolute -left-52 top-20 h-[520px] w-[520px] rounded-full blur-[90px]" />
      <div className="fr-blob-blue pointer-events-none absolute -right-44 bottom-0 h-[460px] w-[460px] rounded-full blur-[90px]" />
      <div className="pointer-events-none absolute right-[20%] top-[18%] h-[320px] w-[320px] rounded-full bg-[#bec6e0]/5 blur-[80px]" />

      <header className="relative z-10 h-12 border-b border-[var(--fr-border)] bg-[var(--fr-bg)]/55 px-6 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between">
          <img
            alt="FocusRest"
            className="h-8 max-w-[170px] object-contain"
            src={horizontalLogoUrl}
          />
          <button
            className="fr-button-secondary rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em]"
            onClick={onOpenSettings}
            type="button"
          >
            Configuración
          </button>
        </div>
      </header>

      <section className="relative z-10 mx-auto grid h-[calc(100dvh-48px)] w-full max-w-7xl gap-[clamp(16px,3vw,44px)] px-6 py-[clamp(8px,2vh,18px)] lg:grid-cols-[minmax(0,1fr)_minmax(480px,600px)] lg:items-center">
        <section className="max-w-2xl">
          <p className="fr-badge mb-[clamp(12px,2.2vh,24px)] inline-flex rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em]">
            MVP en construcción
          </p>

          <h1>
            <img
              alt="FocusRest - Trabajá con foco, descansá a tiempo"
              className="h-auto max-h-[clamp(104px,20vh,164px)] w-full max-w-[420px] object-contain object-left drop-shadow-xl"
              src={heroLogoUrl}
            />
          </h1>

          <p className="fr-muted-strong mt-[clamp(14px,2.4vh,24px)] max-w-xl text-[clamp(15px,1.7vw,18px)] leading-7">
            Una experiencia local de escritorio para trabajar con foco y
            preparar descansos saludables sin interrumpir tu flujo.
          </p>

          <div className="mt-[clamp(18px,3.2vh,32px)] flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              className="fr-button-primary rounded-xl px-6 py-2.5 text-base font-bold"
              onClick={onOpenSettings}
              type="button"
            >
              Configuración
            </button>
            <span className="fr-muted-strong text-base">
              Ajustes locales disponibles
            </span>
          </div>
        </section>

        <section className="fr-card rounded-[28px] p-[clamp(16px,2.4vw,22px)]">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="fr-muted text-xs font-medium uppercase tracking-[0.12em]">
                Estado actual
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h2 className="break-words text-[clamp(30px,3.5vw,48px)] font-extrabold leading-none text-[var(--fr-text)]">
                  {timerStateLabel.title}
                </h2>
                {isEmergencyPaused ? (
                  <span className="rounded-full border border-rose-200/25 bg-rose-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-rose-100">
                    Emergencia
                  </span>
                ) : (
                  <span className="h-3 w-3 rounded-full bg-[var(--fr-disabled)]" />
                )}
              </div>
              <p className="fr-muted-strong mt-2.5 max-w-xl text-sm leading-5">
                {timerStateLabel.description}
              </p>
            </div>

            <div className="fr-panel fr-muted hidden h-16 w-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold md:grid">
              FR
            </div>
          </div>

          {statusView.shouldShowRemainingTime &&
            statusView.remainingTimeLabel &&
            snapshot.currentState !== "WORK_RUNNING" && (
              <div className="fr-panel mt-4 rounded-2xl border-[var(--fr-border-strong)] bg-[var(--fr-mint-soft)] p-2.5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--fr-mint)]">
                  Tiempo restante
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--fr-text)]">
                  {statusView.remainingTimeLabel}
                </p>
              </div>
            )}

          {!isEmergencyPaused && (
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="fr-panel rounded-2xl bg-black/10 p-3">
                <p className="fr-muted text-xs font-medium uppercase tracking-[0.12em]">
                  Ciclo
                </p>
                <p className="mt-1 text-base font-medium text-[var(--fr-text)]">
                  {snapshot.cycleIndex > 0
                    ? `${snapshot.cycleIndex} de ${snapshot.totalCycles}`
                    : "Sin iniciar"}
                </p>
              </div>
              <div className="fr-panel rounded-2xl bg-black/10 p-3">
                <p className="fr-muted text-xs font-medium uppercase tracking-[0.12em]">
                  Pospuesto
                </p>
                <p className="mt-1 text-base font-medium text-[var(--fr-text)]">
                  {snapshot.postponedMinutesUsed} min
                </p>
              </div>
            </div>
          )}

          {!isEmergencyPaused && snapshot.postponeMessage && (
            <p className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3 text-sm leading-5 text-amber-100">
              {snapshot.postponeMessage}
            </p>
          )}

          <div className="mt-4 grid gap-2">
            {isEmergencyPaused ? (
              <button
                className="fr-button-primary rounded-xl px-5 py-2.5 text-base font-bold"
                onClick={onResumeEmergencyBreak}
                type="button"
              >
                Retomar descanso
              </button>
            ) : (
              <button
                className="fr-button-primary rounded-xl px-5 py-2.5 text-base font-bold"
                disabled={isJourneyActive}
                onClick={onStartJourney}
                type="button"
              >
                Iniciar jornada
              </button>
            )}

            {isEmergencyPaused && (
              <button
                className="fr-button-secondary rounded-xl px-5 py-2.5 text-base font-bold"
                onClick={onFinishEmergencyBreak}
                type="button"
              >
                Finalizar descanso y volver al trabajo
              </button>
            )}

            <button
              className="fr-button-secondary rounded-xl px-5 py-2.5 text-base font-bold"
              disabled={!isJourneyActive}
              onClick={onStopJourney}
              type="button"
            >
              Detener jornada
            </button>

            {!isEmergencyPaused && (
              <button
                className="rounded-xl px-5 py-2 text-sm font-bold uppercase tracking-[0.22em] text-[var(--fr-muted)] transition hover:text-[var(--fr-text)] disabled:cursor-not-allowed disabled:text-[var(--fr-disabled)]"
                disabled={!isJourneyActive}
                onClick={onRefreshTimer}
                type="button"
              >
                Refrescar
              </button>
            )}

            {canPostpone && (
              <button
                className="rounded-xl border border-amber-300/30 bg-amber-300/10 px-5 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-amber-300/15"
                onClick={onPostponeBreak}
                type="button"
              >
                Posponer 5 min
              </button>
            )}

            {import.meta.env.DEV && (
              <div className="mt-2 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-2.5">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-100/70">
                  Herramienta temporal
                </p>
                <button
                  className="rounded-xl border border-amber-300/25 px-4 py-2 text-xs font-bold text-amber-100/85 transition hover:bg-amber-300/10 hover:text-amber-50"
                  onClick={onForceBreakForDev}
                  type="button"
                >
                  Forzar descanso DEV
                </button>
              </div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
