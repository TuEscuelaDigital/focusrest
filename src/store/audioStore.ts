import { useCallback, useState } from "react";
import {
  DEFAULT_AUDIO_RUNTIME_STATE,
  addAudioLink,
  loadAudioSettings,
  markAudioFailed,
  markAudioPlaying,
  prepareAudioForBreak,
  removeAudioLink,
  saveAudioSettings,
  selectNextAudioLink,
  stopAudioPlayback,
  updateAudioEnabled,
  updateRandomizeOnBreak,
  updateSelectedAudioCategory,
} from "../services/audioService";
import type {
  AudioCategory,
  AudioRuntimeState,
  AudioSettings,
} from "../types/audio";

export type AudioStore = {
  audioSettings: AudioSettings;
  audioRuntime: AudioRuntimeState;
  addLinkError?: string;
  addLink: (category: AudioCategory, title: string, link: string) => boolean;
  clearAddLinkError: () => void;
  markFailed: (error: string) => void;
  markPlaying: () => void;
  prepareForBreak: () => void;
  removeLink: (category: AudioCategory, linkId: string) => void;
  selectNext: () => void;
  setEnabled: (enabled: boolean) => void;
  setRandomizeOnBreak: (randomizeOnBreak: boolean) => void;
  setSelectedCategory: (category: AudioCategory) => void;
  stopPlayback: () => void;
};

export function useAudioStore(): AudioStore {
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() =>
    loadAudioSettings(),
  );
  const [audioRuntime, setAudioRuntime] = useState<AudioRuntimeState>(
    DEFAULT_AUDIO_RUNTIME_STATE,
  );
  const [addLinkError, setAddLinkError] = useState<string | undefined>();

  const persistSettings = useCallback((settings: AudioSettings) => {
    saveAudioSettings(settings);
    setAudioSettings(settings);
  }, []);

  const setEnabled = useCallback(
    (enabled: boolean) => {
      const nextSettings = updateAudioEnabled(audioSettings, enabled);

      persistSettings(nextSettings);

      if (!enabled) {
        setAudioRuntime(prepareAudioForBreak(nextSettings));
      }
    },
    [audioSettings, persistSettings],
  );

  const setSelectedCategory = useCallback(
    (category: AudioCategory) => {
      const nextSettings = updateSelectedAudioCategory(audioSettings, category);

      persistSettings(nextSettings);
      setAudioRuntime(prepareAudioForBreak(nextSettings));
    },
    [audioSettings, persistSettings],
  );

  const setRandomizeOnBreak = useCallback(
    (randomizeOnBreak: boolean) => {
      persistSettings(updateRandomizeOnBreak(audioSettings, randomizeOnBreak));
    },
    [audioSettings, persistSettings],
  );

  const addLink = useCallback(
    (category: AudioCategory, title: string, link: string) => {
      const result = addAudioLink(audioSettings, category, title, link);

      if (result.error) {
        setAddLinkError(result.error);
        return false;
      }

      setAddLinkError(undefined);
      persistSettings(result.settings);
      return true;
    },
    [audioSettings, persistSettings],
  );

  const removeLink = useCallback(
    (category: AudioCategory, linkId: string) => {
      setAddLinkError(undefined);
      persistSettings(removeAudioLink(audioSettings, category, linkId));
    },
    [audioSettings, persistSettings],
  );

  const prepareForBreak = useCallback(() => {
    setAudioRuntime(prepareAudioForBreak(audioSettings));
  }, [audioSettings]);

  const selectNext = useCallback(() => {
    setAudioRuntime((currentRuntime) =>
      selectNextAudioLink(audioSettings, currentRuntime),
    );
  }, [audioSettings]);

  const markPlaying = useCallback(() => {
    setAudioRuntime((currentRuntime) => markAudioPlaying(currentRuntime));
  }, []);

  const markFailed = useCallback((error: string) => {
    setAudioRuntime((currentRuntime) => markAudioFailed(currentRuntime, error));
  }, []);

  const stopPlayback = useCallback(() => {
    setAudioRuntime((currentRuntime) => stopAudioPlayback(currentRuntime));
  }, []);

  return {
    audioSettings,
    audioRuntime,
    addLinkError,
    addLink,
    clearAddLinkError: () => setAddLinkError(undefined),
    markFailed,
    markPlaying,
    prepareForBreak,
    removeLink,
    selectNext,
    setEnabled,
    setRandomizeOnBreak,
    setSelectedCategory,
    stopPlayback,
  };
}
