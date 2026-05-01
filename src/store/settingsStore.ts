import { useCallback, useState } from "react";
import {
  loadFocusRestSettings,
  saveFocusRestSettings,
  type SaveSettingsResult,
} from "../services/settingsService";
import type { FocusRestSettings } from "../types/settings";

export type SettingsStore = {
  settings: FocusRestSettings;
  saveSettings: (settings: FocusRestSettings) => SaveSettingsResult;
};

export function useSettingsStore(): SettingsStore {
  const [settings, setSettings] = useState<FocusRestSettings>(() =>
    loadFocusRestSettings(),
  );

  const saveSettings = useCallback((nextSettings: FocusRestSettings) => {
    const result = saveFocusRestSettings(nextSettings);

    if (result.isValid) {
      setSettings(nextSettings);
    }

    return result;
  }, []);

  return {
    settings,
    saveSettings,
  };
}
