import { useEffect, useState } from "react";
import {
  getNextSuggestionCategory,
  selectBreakSuggestions,
} from "../../services/suggestionService";
import type { AudioStore } from "../../store/audioStore";
import type { SuggestionCategory } from "../../types/suggestions";
import type { TimerStateSnapshot } from "../../types/timer";
import { AudioControls } from "../AudioControls";
import { EmergencyModal } from "../EmergencyModal";
import { SuggestionCard } from "../SuggestionCard";
import horizontalLogoUrl from "../../assets/branding/horizontal-logo.png";

type BreakScreenProps = {
  onEmergencyConfirm: (reason?: string) => void;
  audioStore: AudioStore;
  progressPercent: number;
  remainingTimeLabel: string;
  snapshot: TimerStateSnapshot;
};

const SUGGESTION_TABS: Array<{ category: SuggestionCategory; label: string }> = [
  { category: "STRETCHING", label: "Estiramiento" },
  { category: "RELAXATION", label: "Relajación" },
  { category: "ACTIVATION", label: "Activación" },
];

const SUGGESTION_ROTATION_MS = 25_000;

export function BreakScreen({
  onEmergencyConfirm,
  audioStore,
  progressPercent,
  remainingTimeLabel,
  snapshot,
}: BreakScreenProps) {
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [selectedSuggestionCategory, setSelectedSuggestionCategory] =
    useState<SuggestionCategory>("STRETCHING");
  const [manualRotationResetKey, setManualRotationResetKey] = useState(0);
  const suggestions = selectBreakSuggestions(
    snapshot.cycleIndex,
    snapshot.breakStartedAt,
  );
  const selectedSuggestion =
    suggestions.find(
      (suggestion) => suggestion.category === selectedSuggestionCategory,
    ) ?? suggestions[0];
  const roundedProgress = Math.round(progressPercent);

  useEffect(() => {
    audioStore.prepareForBreak();
  }, [audioStore.prepareForBreak, snapshot.breakStartedAt]);

  useEffect(() => {
    const rotationId = window.setInterval(() => {
      setSelectedSuggestionCategory((currentCategory) =>
        getNextSuggestionCategory(currentCategory),
      );
    }, SUGGESTION_ROTATION_MS);

    return () => window.clearInterval(rotationId);
  }, [manualRotationResetKey, snapshot.breakStartedAt]);

  function handleSelectSuggestionCategory(category: SuggestionCategory) {
    setSelectedSuggestionCategory(category);
    setManualRotationResetKey((currentKey) => currentKey + 1);
  }

  return (
    <main className="fr-screen relative min-h-[100dvh] overflow-hidden">
      <div className="fr-screen-gradient pointer-events-none fixed inset-0 overflow-hidden" />
      <div className="fr-blob-mint pointer-events-none absolute -left-40 -top-48 h-[600px] w-[600px] rounded-full blur-[80px]" />
      <div className="fr-blob-blue pointer-events-none absolute -right-24 bottom-16 h-[500px] w-[500px] rounded-full blur-[80px]" />
      <div className="pointer-events-none absolute right-[18%] top-[30%] h-[400px] w-[400px] rounded-full bg-[#bec6e0]/5 blur-[80px]" />
      <div className="pointer-events-none fixed inset-0 border-[12px] border-white/[0.03] mix-blend-overlay" />

      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onCancel={() => setIsEmergencyModalOpen(false)}
        onConfirm={(reason) => {
          setIsEmergencyModalOpen(false);
          onEmergencyConfirm(reason);
        }}
      />

      <header className="fixed left-0 top-0 z-20 flex w-full items-center justify-between border-b border-[var(--fr-border)] bg-[var(--fr-bg-soft)]/60 px-6 py-2.5 backdrop-blur-xl max-[800px]:py-2">
        <img
          alt="FocusRest"
          className="h-8 max-w-[170px] object-contain max-[800px]:h-7"
          src={horizontalLogoUrl}
        />
        <div className="fr-muted flex items-center gap-4">
          <span className="fr-panel rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
            Descanso
          </span>
        </div>
      </header>

      <section className="relative z-10 flex min-h-[100dvh] flex-col">
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-3 pt-14 max-[800px]:pb-2 max-[800px]:pt-12">
          <div className="mb-[clamp(16px,4vh,48px)] flex flex-col items-center">
            <div className="text-[clamp(56px,10vh,84px)] font-semibold leading-none tracking-normal text-[var(--fr-text)] drop-shadow-xl">
              {remainingTimeLabel}
            </div>
            <div className="mt-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--fr-mint)] max-[800px]:mt-1">
              Tiempo restante
            </div>
            <div className="fr-muted mt-2 text-xs font-medium uppercase tracking-[0.16em] max-[800px]:mt-1">
              Ciclo {snapshot.cycleIndex} de {snapshot.totalCycles} -{" "}
              {roundedProgress}%
            </div>
          </div>

          {selectedSuggestion ? (
            <div className="w-full max-w-xl">
              <SuggestionCard suggestion={selectedSuggestion} />
              <div className="mt-[clamp(14px,3vh,32px)] flex justify-center gap-3">
                {SUGGESTION_TABS.map((tab) => {
                  const isSelected = selectedSuggestionCategory === tab.category;

                  return (
                    <button
                      aria-label={tab.label}
                      className={`h-2 w-2 rounded-full transition ${
                        isSelected
                          ? "bg-[var(--fr-mint)] shadow-[0_0_8px_rgba(16,224,177,0.6)]"
                          : "bg-[var(--fr-disabled)] hover:bg-[var(--fr-muted)]"
                      }`}
                      key={tab.category}
                      onClick={() =>
                        handleSelectSuggestionCategory(tab.category)
                      }
                      title={tab.label}
                      type="button"
                    />
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <footer className="relative z-20 mx-auto flex w-full max-w-3xl flex-col items-center gap-[clamp(10px,2.2vh,24px)] px-6 pb-[clamp(12px,3vh,32px)]">
          <AudioControls
            mode="break"
            onMarkFailed={audioStore.markFailed}
            onMarkPlaying={audioStore.markPlaying}
            onSelectNext={audioStore.selectNext}
            onSetEnabled={audioStore.setEnabled}
            onSetSelectedCategory={audioStore.setSelectedCategory}
            onStopPlayback={audioStore.stopPlayback}
            runtime={audioStore.audioRuntime}
            settings={audioStore.audioSettings}
          />

          <div className="flex w-full flex-col items-center gap-2 text-center md:flex-row md:justify-between md:text-left">
            <p className="fr-muted max-w-xl text-xs leading-5">
              Realizá solo movimientos cómodos. Si sentís dolor, mareo o
              incomodidad, detenete.
            </p>
            <button
              className="fr-button-secondary shrink-0 rounded-full px-6 py-2 text-xs font-bold uppercase tracking-[0.22em] opacity-60 transition duration-300 hover:opacity-100 max-[800px]:py-1.5"
              onClick={() => setIsEmergencyModalOpen(true)}
              type="button"
            >
              Emergencia
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
