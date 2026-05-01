import { AudioControls } from "../components/AudioControls";
import { SettingsForm } from "../components/SettingsForm/SettingsForm";
import type { SaveSettingsResult } from "../services/settingsService";
import type { AudioStore } from "../store/audioStore";
import type { FocusRestSettings } from "../types/settings";

type SettingsPageProps = {
  settings: FocusRestSettings;
  audioStore: AudioStore;
  onBack: () => void;
  onSave: (settings: FocusRestSettings) => SaveSettingsResult;
};

export function SettingsPage({
  settings,
  audioStore,
  onBack,
  onSave,
}: SettingsPageProps) {
  return (
    <main className="fr-screen fr-screen-gradient relative min-h-[100dvh] overflow-x-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="fr-blob-mint absolute -left-40 top-[-18rem] h-[34rem] w-[34rem] rounded-full blur-[130px]" />
        <div className="fr-blob-blue absolute right-[-12rem] top-24 h-[28rem] w-[28rem] rounded-full blur-[120px]" />
        <div className="absolute bottom-[-18rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[var(--fr-bg-soft)]/80 blur-[100px]" />
      </div>

      <section className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-[clamp(1rem,3vw,2.5rem)] py-[clamp(1rem,3vw,2rem)]">
        <header className="fr-card flex flex-col gap-4 rounded-[28px] p-[clamp(1rem,2.2vw,1.5rem)] md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <span className="fr-badge inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em]">
              Configuración
            </span>
            <h1 className="mt-4 text-[clamp(2.1rem,5vw,4rem)] font-black leading-none tracking-normal text-[var(--fr-text-strong)]">
              Ajustes locales
            </h1>
            <p className="fr-muted-strong mt-3 max-w-2xl text-sm leading-6 md:text-base">
              Ajustá tu jornada, descansos y sonido. Los cambios se guardan de
              forma temporal en este dispositivo.
            </p>
          </div>

          <button
            className="fr-button-secondary inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-bold shadow-[0_12px_30px_rgba(0,0,0,0.22)]"
            onClick={onBack}
            type="button"
          >
            Volver al inicio
          </button>
        </header>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
          <SettingsForm initialSettings={settings} onSave={onSave} />
          <AudioControls
            addLinkError={audioStore.addLinkError}
            onAddLink={audioStore.addLink}
            onClearAddLinkError={audioStore.clearAddLinkError}
            onRemoveLink={audioStore.removeLink}
            onSetEnabled={audioStore.setEnabled}
            onSetRandomizeOnBreak={audioStore.setRandomizeOnBreak}
            onSetSelectedCategory={audioStore.setSelectedCategory}
            settings={audioStore.audioSettings}
          />
        </div>
      </section>
    </main>
  );
}
