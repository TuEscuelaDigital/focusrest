import type {
  AudioCategory,
  AudioLink,
  AudioRuntimeState,
  AudioSettings,
} from "../types/audio";

const AUDIO_SETTINGS_STORAGE_KEY = "focusrest.audioSettings.v1";

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  enabled: false,
  selectedCategory: "RELAX_SOUND",
  links: {
    music: [],
    relaxSound: [],
  },
  randomizeOnBreak: true,
};

export type AddAudioLinkResult = {
  settings: AudioSettings;
  error?: string;
};

type YoutubeEmbedOptions = {
  autoplay?: boolean;
};

export const DEFAULT_AUDIO_RUNTIME_STATE: AudioRuntimeState = {
  playbackStatus: "IDLE",
  selectedCategory: DEFAULT_AUDIO_SETTINGS.selectedCategory,
};

export function loadAudioSettings(): AudioSettings {
  if (!isBrowserStorageAvailable()) {
    return DEFAULT_AUDIO_SETTINGS;
  }

  const rawSettings = window.localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);

  if (!rawSettings) {
    return DEFAULT_AUDIO_SETTINGS;
  }

  try {
    return normalizeAudioSettings(
      JSON.parse(rawSettings) as Partial<AudioSettings>,
    );
  } catch {
    return DEFAULT_AUDIO_SETTINGS;
  }
}

export function saveAudioSettings(settings: AudioSettings): void {
  if (!isBrowserStorageAvailable()) {
    return;
  }

  window.localStorage.setItem(
    AUDIO_SETTINGS_STORAGE_KEY,
    JSON.stringify(normalizeAudioSettings(settings)),
  );
}

export function addAudioLink(
  settings: AudioSettings,
  category: AudioCategory,
  rawTitle: string,
  rawLink: string,
  idFactory: () => string = createAudioLinkId,
): AddAudioLinkResult {
  const title = rawTitle.trim();
  const link = rawLink.trim();

  if (!title) {
    return {
      settings,
      error: "Ingresa un nombre para el audio.",
    };
  }

  if (!link) {
    return {
      settings,
      error: "Ingresa un link de YouTube.",
    };
  }

  if (!isValidYoutubeUrl(link)) {
    return {
      settings,
      error: "Usa un link válido de YouTube.",
    };
  }

  const linkKey = getAudioLinkKey(category);

  if (settings.links[linkKey].some((audioLink) => audioLink.url === link)) {
    return {
      settings,
      error: "Este link ya está cargado en esta categoría.",
    };
  }

  return {
    settings: {
      ...settings,
      links: {
      ...settings.links,
        [linkKey]: [
          ...settings.links[linkKey],
          {
            id: idFactory(),
            title,
            url: link,
          },
        ],
      },
    },
  };
}

export function removeAudioLink(
  settings: AudioSettings,
  category: AudioCategory,
  linkIdToRemove: string,
): AudioSettings {
  const linkKey = getAudioLinkKey(category);

  return {
    ...settings,
    links: {
      ...settings.links,
      [linkKey]: settings.links[linkKey].filter(
        (link) => link.id !== linkIdToRemove,
      ),
    },
  };
}

export function updateAudioEnabled(
  settings: AudioSettings,
  enabled: boolean,
): AudioSettings {
  return {
    ...settings,
    enabled,
  };
}

export function updateSelectedAudioCategory(
  settings: AudioSettings,
  selectedCategory: AudioCategory,
): AudioSettings {
  return {
    ...settings,
    selectedCategory,
  };
}

export function updateRandomizeOnBreak(
  settings: AudioSettings,
  randomizeOnBreak: boolean,
): AudioSettings {
  return {
    ...settings,
    randomizeOnBreak,
  };
}

export function prepareAudioForBreak(
  settings: AudioSettings,
  randomValue = Math.random(),
): AudioRuntimeState {
  if (!settings.enabled) {
    return {
      playbackStatus: "DISABLED",
      selectedCategory: settings.selectedCategory,
    };
  }

  const selectedLink = selectAudioLink(settings, undefined, randomValue);

  if (!selectedLink) {
    return {
      playbackStatus: "NO_LINKS",
      selectedCategory: settings.selectedCategory,
    };
  }

  return {
    playbackStatus: "IDLE",
    selectedCategory: settings.selectedCategory,
    currentLink: selectedLink,
  };
}

export function selectAudioLink(
  settings: AudioSettings,
  currentLink?: AudioLink,
  randomValue = Math.random(),
): AudioLink | undefined {
  const links = getSelectedCategoryLinks(settings);

  if (links.length === 0) {
    return undefined;
  }

  if (!settings.randomizeOnBreak) {
    return links[0];
  }

  if (links.length === 1) {
    return links[0];
  }

  const selectedIndex = Math.min(
    Math.floor(Math.max(0, Math.min(randomValue, 0.999999)) * links.length),
    links.length - 1,
  );
  const selectedLink = links[selectedIndex];

  if (selectedLink.id !== currentLink?.id) {
    return selectedLink;
  }

  return links[(selectedIndex + 1) % links.length];
}

export function selectNextAudioLink(
  settings: AudioSettings,
  runtimeState: AudioRuntimeState,
): AudioRuntimeState {
  if (!settings.enabled) {
    return {
      playbackStatus: "DISABLED",
      selectedCategory: settings.selectedCategory,
    };
  }

  const links = getSelectedCategoryLinks(settings);

  if (links.length === 0) {
    return {
      playbackStatus: "NO_LINKS",
      selectedCategory: settings.selectedCategory,
    };
  }

  const currentIndex = runtimeState.currentLink
    ? links.findIndex((link) => link.id === runtimeState.currentLink?.id)
    : -1;
  const nextIndex =
    currentIndex === -1 || currentIndex === links.length - 1
      ? 0
      : currentIndex + 1;

  return {
    playbackStatus:
      runtimeState.playbackStatus === "PLAYING" ? "PLAYING" : "IDLE",
    selectedCategory: settings.selectedCategory,
    currentLink: links[nextIndex],
    lastError: undefined,
  };
}

export function markAudioPlaying(
  runtimeState: AudioRuntimeState,
): AudioRuntimeState {
  if (!runtimeState.currentLink) {
    return runtimeState;
  }

  return {
    ...runtimeState,
    playbackStatus: "PLAYING",
    lastError: undefined,
  };
}

export function markAudioFailed(
  runtimeState: AudioRuntimeState,
  error: string,
): AudioRuntimeState {
  return {
    ...runtimeState,
    playbackStatus: "FAILED",
    lastError: error,
  };
}

export function stopAudioPlayback(
  runtimeState: AudioRuntimeState,
): AudioRuntimeState {
  return {
    ...runtimeState,
    playbackStatus: runtimeState.currentLink ? "IDLE" : runtimeState.playbackStatus,
    lastError: undefined,
  };
}

export function getSelectedCategoryLinks(settings: AudioSettings): AudioLink[] {
  return settings.links[getAudioLinkKey(settings.selectedCategory)];
}

export function getAudioLinkKey(
  category: AudioCategory,
): keyof AudioSettings["links"] {
  return category === "MUSIC" ? "music" : "relaxSound";
}

export function isValidYoutubeUrl(rawLink: string): boolean {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(rawLink.trim());
  } catch {
    return false;
  }

  if (parsedUrl.protocol !== "https:") {
    return false;
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  if (hostname === "youtu.be") {
    return parsedUrl.pathname.length > 1;
  }

  if (
    hostname === "www.youtube.com" ||
    hostname === "youtube.com" ||
    hostname === "music.youtube.com"
  ) {
    if (hostname === "music.youtube.com") {
      return parsedUrl.pathname.length > 1;
    }

    if (parsedUrl.pathname === "/watch") {
      return Boolean(parsedUrl.searchParams.get("v"));
    }

    if (parsedUrl.pathname === "/playlist") {
      return Boolean(parsedUrl.searchParams.get("list"));
    }
  }

  return false;
}

export function getYoutubeEmbedUrl(
  rawLink: string,
  options: YoutubeEmbedOptions = {},
): string | null {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(rawLink.trim());
  } catch {
    return null;
  }

  if (parsedUrl.protocol !== "https:") {
    return null;
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const isYoutubeHost =
    hostname === "www.youtube.com" ||
    hostname === "youtube.com" ||
    hostname === "music.youtube.com";
  let embedUrl: URL | null = null;

  if (hostname === "youtu.be") {
    const videoId = parsedUrl.pathname.split("/").filter(Boolean)[0];

    if (videoId) {
      embedUrl = new URL(`https://www.youtube.com/embed/${videoId}`);
    }
  }

  if (isYoutubeHost && parsedUrl.pathname === "/watch") {
    const videoId = parsedUrl.searchParams.get("v");

    if (videoId) {
      embedUrl = new URL(`https://www.youtube.com/embed/${videoId}`);
    }
  }

  if (isYoutubeHost && parsedUrl.pathname === "/playlist") {
    const playlistId = parsedUrl.searchParams.get("list");

    if (playlistId) {
      embedUrl = new URL("https://www.youtube.com/embed/videoseries");
      embedUrl.searchParams.set("list", playlistId);
    }
  }

  if (!embedUrl) {
    return null;
  }

  embedUrl.searchParams.set("autoplay", options.autoplay ? "1" : "0");
  embedUrl.searchParams.set("controls", "0");
  embedUrl.searchParams.set("modestbranding", "1");
  embedUrl.searchParams.set("enablejsapi", "0");

  return embedUrl.toString();
}

export function normalizeAudioSettings(
  settings: Partial<AudioSettings>,
): AudioSettings {
  const selectedCategory =
    settings.selectedCategory === "MUSIC" ||
    settings.selectedCategory === "RELAX_SOUND"
      ? settings.selectedCategory
      : DEFAULT_AUDIO_SETTINGS.selectedCategory;

  return {
    enabled: Boolean(settings.enabled ?? DEFAULT_AUDIO_SETTINGS.enabled),
    selectedCategory,
    links: {
      music: Array.isArray(settings.links?.music)
        ? normalizeAudioLinks(settings.links.music, "music")
        : DEFAULT_AUDIO_SETTINGS.links.music,
      relaxSound: Array.isArray(settings.links?.relaxSound)
        ? normalizeAudioLinks(settings.links.relaxSound, "relaxSound")
        : DEFAULT_AUDIO_SETTINGS.links.relaxSound,
    },
    randomizeOnBreak: Boolean(
      settings.randomizeOnBreak ?? DEFAULT_AUDIO_SETTINGS.randomizeOnBreak,
    ),
  };
}

function normalizeAudioLinks(
  links: unknown[],
  categoryKey: keyof AudioSettings["links"],
): AudioLink[] {
  return links.reduce<AudioLink[]>((normalizedLinks, rawLink, index) => {
    const normalizedLink = normalizeAudioLink(rawLink, categoryKey, index);

    if (!normalizedLink) {
      return normalizedLinks;
    }

    if (normalizedLinks.some((link) => link.url === normalizedLink.url)) {
      return normalizedLinks;
    }

    return [...normalizedLinks, normalizedLink];
  }, []);
}

function normalizeAudioLink(
  rawLink: unknown,
  categoryKey: keyof AudioSettings["links"],
  index: number,
): AudioLink | undefined {
  if (typeof rawLink === "string") {
    const url = rawLink.trim();

    if (!isValidYoutubeUrl(url)) {
      return undefined;
    }

    return {
      id: `legacy-${categoryKey}-${index + 1}`,
      title: `Audio ${index + 1}`,
      url,
    };
  }

  if (!rawLink || typeof rawLink !== "object") {
    return undefined;
  }

  const possibleLink = rawLink as Partial<AudioLink>;
  const title = typeof possibleLink.title === "string"
    ? possibleLink.title.trim()
    : "";
  const url = typeof possibleLink.url === "string"
    ? possibleLink.url.trim()
    : "";
  const id = typeof possibleLink.id === "string" && possibleLink.id.trim()
    ? possibleLink.id.trim()
    : `migrated-${categoryKey}-${index + 1}`;

  if (!title || !isValidYoutubeUrl(url)) {
    return undefined;
  }

  return {
    id,
    title,
    url,
  };
}

function createAudioLinkId(): string {
  return `audio-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function isBrowserStorageAvailable(): boolean {
  return typeof window !== "undefined" && "localStorage" in window;
}
