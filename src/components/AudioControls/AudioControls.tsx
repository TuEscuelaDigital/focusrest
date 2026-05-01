import { useState } from "react";
import {
  getAudioLinkKey,
  getYoutubeEmbedUrl,
} from "../../services/audioService";
import type {
  AudioCategory,
  AudioRuntimeState,
  AudioSettings,
} from "../../types/audio";
import { YouTubeAudioPlayer } from "../YouTubeAudioPlayer";

type AudioControlsMode = "settings" | "break";

type AudioControlsProps = {
  addLinkError?: string;
  runtime?: AudioRuntimeState;
  mode?: AudioControlsMode;
  onAddLink?: (category: AudioCategory, title: string, link: string) => boolean;
  onClearAddLinkError?: () => void;
  onMarkFailed?: (error: string) => void;
  onMarkPlaying?: () => void;
  onRemoveLink?: (category: AudioCategory, linkId: string) => void;
  onSelectNext?: () => void;
  onSetEnabled: (enabled: boolean) => void;
  onSetRandomizeOnBreak?: (randomizeOnBreak: boolean) => void;
  onSetSelectedCategory: (category: AudioCategory) => void;
  onStopPlayback?: () => void;
  settings: AudioSettings;
};

const CATEGORY_OPTIONS: Array<{ label: string; value: AudioCategory }> = [
  { label: "Música", value: "MUSIC" },
  { label: "Sonido relax", value: "RELAX_SOUND" },
];

export function AudioControls({
  addLinkError,
  runtime,
  mode = "settings",
  onAddLink,
  onClearAddLinkError,
  onMarkFailed,
  onMarkPlaying,
  onRemoveLink,
  onSelectNext,
  onSetEnabled,
  onSetRandomizeOnBreak,
  onSetSelectedCategory,
  onStopPlayback,
  settings,
}: AudioControlsProps) {
  const [draftTitle, setDraftTitle] = useState("");
  const [draftLink, setDraftLink] = useState("");
  const selectedLinkKey = getAudioLinkKey(settings.selectedCategory);
  const selectedLinks = settings.links[selectedLinkKey];
  const isSettingsMode = mode === "settings";
  const playbackStatus = runtime?.playbackStatus ?? "IDLE";
  const compactAudioTitle = getCompactAudioTitle(
    playbackStatus,
    settings.selectedCategory,
    runtime?.currentLink?.title,
  );
  const embedUrl =
    runtime?.playbackStatus === "PLAYING" && runtime.currentLink
      ? getYoutubeEmbedUrl(runtime.currentLink.url, { autoplay: true })
      : null;
  const canUsePlaybackControls =
    settings.enabled &&
    Boolean(runtime?.currentLink) &&
    runtime?.playbackStatus !== "DISABLED" &&
    runtime?.playbackStatus !== "NO_LINKS";

  function handlePlayAudio() {
    if (!runtime?.currentLink) {
      return;
    }

    const nextEmbedUrl = getYoutubeEmbedUrl(runtime.currentLink.url, {
      autoplay: true,
    });

    if (!nextEmbedUrl) {
      onMarkFailed?.(
        "No se pudo reproducir este audio. El descanso continúa normalmente.",
      );
      return;
    }

    onMarkPlaying?.();
  }

  function handlePlayerError() {
    onMarkFailed?.(
      "No se pudo reproducir este audio. El descanso continúa normalmente.",
    );
  }

  function handleAddLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!onAddLink) {
      return;
    }

    const wasAdded = onAddLink(
      settings.selectedCategory,
      draftTitle,
      draftLink,
    );

    if (wasAdded) {
      setDraftTitle("");
      setDraftLink("");
    }
  }

  if (!isSettingsMode) {
    return (
      <section className="fr-card w-full rounded-full px-4 py-3 shadow-lg shadow-black/20 max-[800px]:px-3 max-[800px]:py-2.5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 max-[760px]:gap-3 max-[640px]:grid-cols-[auto_minmax(0,1fr)]">
          <div className="flex shrink-0 items-center gap-2">
            <button
              aria-label="Pausar audio"
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--fr-border)] text-[var(--fr-muted-strong)] transition hover:border-[var(--fr-border-strong)] hover:text-[var(--fr-text)] disabled:cursor-not-allowed disabled:border-[var(--fr-border)] disabled:text-[var(--fr-disabled)] max-[800px]:h-9 max-[800px]:w-9"
              disabled={!canUsePlaybackControls}
              onClick={onStopPlayback}
              title="Pausar audio"
              type="button"
            >
              <PauseIcon />
            </button>
            <button
              aria-label="Reproducir audio"
              className="grid h-11 w-11 place-items-center rounded-full border border-[var(--fr-mint)] text-[var(--fr-mint)] shadow-[0_0_16px_rgba(16,224,177,0.3)] transition hover:scale-105 disabled:cursor-not-allowed disabled:border-[var(--fr-disabled)] disabled:text-[var(--fr-disabled)] disabled:shadow-none max-[800px]:h-10 max-[800px]:w-10"
              disabled={!canUsePlaybackControls}
              onClick={handlePlayAudio}
              title="Reproducir audio"
              type="button"
            >
              <PlayIcon />
            </button>
            <button
              aria-label="Siguiente audio"
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--fr-border)] text-[var(--fr-muted-strong)] transition hover:border-[var(--fr-border-strong)] hover:text-[var(--fr-text)] disabled:cursor-not-allowed disabled:border-[var(--fr-border)] disabled:text-[var(--fr-disabled)] max-[800px]:h-9 max-[800px]:w-9"
              disabled={!canUsePlaybackControls}
              onClick={onSelectNext}
              title="Siguiente audio"
              type="button"
            >
              <NextIcon />
            </button>
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-1 px-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--fr-muted)]">
              Audio
            </span>
            <span className="truncate text-base font-semibold leading-5 text-[var(--fr-text)] max-[800px]:text-sm">
              {compactAudioTitle}
            </span>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3 max-[640px]:col-span-2 max-[640px]:justify-between">
            <button
              aria-label={
                settings.enabled ? "Desactivar audio" : "Activar audio"
              }
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition max-[800px]:h-9 max-[800px]:w-9 ${
                settings.enabled
                  ? "border-[var(--fr-mint)] text-[var(--fr-mint)]"
                  : "border-[var(--fr-border)] text-[var(--fr-muted)]"
              }`}
              onClick={() => onSetEnabled(!settings.enabled)}
              title={settings.enabled ? "Desactivar audio" : "Activar audio"}
              type="button"
            >
              {settings.enabled ? <VolumeOnIcon /> : <VolumeOffIcon />}
            </button>

            <div className="fr-panel flex shrink-0 items-center gap-1 rounded-full bg-black/10 p-1.5">
              {CATEGORY_OPTIONS.map((option) => (
                <button
                  className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                    settings.selectedCategory === option.value
                      ? "bg-[var(--fr-mint)] text-[var(--fr-mint-ink)]"
                      : "text-[var(--fr-muted-strong)] hover:text-[var(--fr-text)]"
                  }`}
                  key={option.value}
                  onClick={() => onSetSelectedCategory(option.value)}
                  type="button"
                >
                  {option.value === "MUSIC" ? "Música" : "Relax"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {runtime?.lastError ? (
          <p className="mt-2 truncate px-2 text-[10px] font-medium uppercase tracking-[0.12em] text-rose-300 max-[800px]:hidden">
            {runtime.lastError}
          </p>
        ) : null}

        {embedUrl && runtime?.currentLink ? (
          <YouTubeAudioPlayer
            embedUrl={embedUrl}
            onError={handlePlayerError}
            title={runtime.currentLink.title}
          />
        ) : null}
      </section>
    );
  }

  return (
    <section
      className="fr-card rounded-[30px] p-[clamp(1rem,2.5vw,1.5rem)]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--fr-mint)]">
            Audio
          </p>
          <h2 className="mt-2 text-2xl font-black text-[var(--fr-text-strong)]">
            Sonido: {settings.enabled ? "Activado" : "Desactivado"}
          </h2>
          <p className="fr-muted-strong mt-2 max-w-2xl text-sm leading-6">
            El audio es opcional. Si YouTube falla o no hay audios, el descanso
            continúa normalmente.
          </p>
        </div>

        <label className="fr-panel flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[var(--fr-text)]">
          <input
            checked={settings.enabled}
            className="h-4 w-4 rounded border-white/20 bg-black/40 text-[var(--fr-mint)]"
            onChange={(event) => onSetEnabled(event.currentTarget.checked)}
            type="checkbox"
          />
          Activar audio
        </label>
      </div>

      <div className="fr-panel mt-5 rounded-[24px] p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--fr-mint)]">
          Categoría por defecto
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
        {CATEGORY_OPTIONS.map((option) => (
          <button
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
              settings.selectedCategory === option.value
                ? "border-[var(--fr-mint)] bg-[var(--fr-mint)] text-[var(--fr-mint-ink)] shadow-[0_10px_28px_rgba(16,224,177,0.2)]"
                : "border-[var(--fr-border)] bg-black/20 text-[var(--fr-muted-strong)] hover:border-[var(--fr-border-strong)] hover:text-[var(--fr-text)]"
            }`}
            key={option.value}
            onClick={() => onSetSelectedCategory(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
        </div>
      </div>

      {isSettingsMode && onAddLink && (
        <form
          className="fr-panel mt-4 rounded-[24px] p-4"
          onSubmit={handleAddLink}
        >
          <div className="mb-4 rounded-2xl border border-[var(--fr-border)] bg-[var(--fr-mint-soft)]/50 px-4 py-3">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--fr-mint)]">
              Nota
            </p>
            <p className="fr-muted-strong text-sm leading-6">
              YouTube es opcional. En cuentas sin Premium pueden aparecer
              anuncios o algunos videos/playlists pueden no reproducirse
              embebidos. Si el audio falla, el descanso continúa normalmente.
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-[var(--fr-text)]">
              Nombre
            </span>
            <input
              className="fr-input min-h-11 w-full rounded-2xl px-4 py-2"
              onChange={(event) => {
                setDraftTitle(event.currentTarget.value);
                onClearAddLinkError?.();
              }}
              placeholder="Ejemplo: Lluvia suave"
              type="text"
              value={draftTitle}
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-2 block text-sm font-semibold text-[var(--fr-text)]">
              Link de YouTube
            </span>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                className="fr-input min-h-11 w-full rounded-2xl px-4 py-2"
                onChange={(event) => {
                  setDraftLink(event.currentTarget.value);
                  onClearAddLinkError?.();
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                type="url"
                value={draftLink}
              />
              <button
                className="fr-button-primary rounded-2xl px-5 py-2.5 text-sm font-black"
                type="submit"
              >
                Agregar audio
              </button>
            </div>
          </label>
          {addLinkError && (
            <p className="mt-2 text-sm font-medium text-rose-300">
              {addLinkError}
            </p>
          )}
        </form>
      )}

      {isSettingsMode && onSetRandomizeOnBreak && (
        <label className="fr-panel mt-4 flex gap-3 rounded-[24px] p-4 transition hover:border-[var(--fr-border-strong)]">
          <input
            checked={settings.randomizeOnBreak}
            className="mt-1 h-4 w-4 rounded border-white/20 bg-black/40 text-[var(--fr-mint)]"
            onChange={(event) =>
              onSetRandomizeOnBreak(event.currentTarget.checked)
            }
            type="checkbox"
          />
          <span>
            <span className="block text-sm font-semibold text-[var(--fr-text-strong)]">
              Elegir aleatoriamente al iniciar descanso
            </span>
            <span className="fr-muted-strong mt-1 block text-sm leading-6">
              La app elegirá un audio cargado de la categoría seleccionada al
              iniciar cada descanso.
            </span>
          </span>
        </label>
      )}

      {isSettingsMode ? (
        <div className="fr-panel mt-4 rounded-[24px] p-4">
        <p className="text-sm font-semibold text-[var(--fr-text)]">
          Audios cargados para{" "}
          {settings.selectedCategory === "MUSIC" ? "Música" : "Sonido relax"}
        </p>
        {selectedLinks.length === 0 ? (
          <p className="fr-panel fr-muted-strong mt-3 rounded-2xl bg-black/20 p-3 text-sm">
            No hay audios cargados para esta categoría.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {selectedLinks.map((link) => (
              <li
                className="fr-panel flex flex-col gap-3 rounded-2xl bg-black/20 p-3 sm:flex-row sm:items-center sm:justify-between"
                key={link.id}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[var(--fr-text)]">
                    {link.title}
                  </span>
                  <span className="fr-muted-strong mt-1 block truncate text-xs">
                    {formatAudioUrl(link.url)}
                  </span>
                </span>
                {isSettingsMode && onRemoveLink && (
                  <button
                    className="fr-button-secondary self-start rounded-2xl px-3 py-2 text-sm font-bold sm:self-auto"
                    onClick={() => onRemoveLink(settings.selectedCategory, link.id)}
                    type="button"
                  >
                    Eliminar
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
      ) : null}
    </section>
  );
}

function getCompactAudioTitle(
  status: AudioRuntimeState["playbackStatus"],
  category: AudioCategory,
  title: string | undefined,
): string {
  if (status === "DISABLED") {
    return "Audio desactivado";
  }

  if (status === "NO_LINKS") {
    return "Sin audios cargados";
  }

  if (status === "FAILED") {
    return "Error de audio";
  }

  if (!title) {
    return "Audio listo";
  }

  return `${getAudioCategoryLabel(category)} · ${title}`;
}

function getAudioCategoryLabel(category: AudioCategory): string {
  return category === "MUSIC" ? "Música" : "Sonido relax";
}

function formatAudioUrl(url: string): string {
  if (url.length <= 52) {
    return url;
  }

  return `${url.slice(0, 30)}...${url.slice(-16)}`;
}

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path d="M6 4.8c0-.8.9-1.3 1.6-.9l7.3 4.4c.7.4.7 1.4 0 1.8l-7.3 4.4A1.05 1.05 0 0 1 6 13.6V4.8Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path d="M6 4.5c0-.6.4-1 1-1h1c.6 0 1 .4 1 1v11c0 .6-.4 1-1 1H7c-.6 0-1-.4-1-1v-11Zm5 0c0-.6.4-1 1-1h1c.6 0 1 .4 1 1v11c0 .6-.4 1-1 1h-1c-.6 0-1-.4-1-1v-11Z" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <path d="M4.5 5.3c0-.7.8-1.1 1.4-.7L11 8V5.3c0-.7.8-1.1 1.4-.7l5 3.4c.5.4.5 1.2 0 1.6l-5 3.4c-.6.4-1.4 0-1.4-.7V9.6L5.9 13c-.6.4-1.4 0-1.4-.7v-7Z" />
    </svg>
  );
}

function VolumeOnIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 20 20"
    >
      <path d="M4 8v4h3l4 3V5L7 8H4Z" />
      <path d="M14 7.2a4 4 0 0 1 0 5.6" />
      <path d="M16.4 5a7 7 0 0 1 0 10" />
    </svg>
  );
}

function VolumeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 20 20"
    >
      <path d="M4 8v4h3l4 3V5L7 8H4Z" />
      <path d="m14 8 4 4" />
      <path d="m18 8-4 4" />
    </svg>
  );
}
