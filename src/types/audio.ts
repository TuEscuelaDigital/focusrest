export type AudioCategory = "MUSIC" | "RELAX_SOUND";

export type AudioLink = {
  id: string;
  title: string;
  url: string;
};

export type AudioSettings = {
  enabled: boolean;
  selectedCategory: AudioCategory;
  links: {
    music: AudioLink[];
    relaxSound: AudioLink[];
  };
  randomizeOnBreak: boolean;
};

export type AudioPlaybackStatus =
  | "IDLE"
  | "PLAYING"
  | "FAILED"
  | "DISABLED"
  | "NO_LINKS";

export type AudioRuntimeState = {
  playbackStatus: AudioPlaybackStatus;
  selectedCategory: AudioCategory;
  currentLink?: AudioLink;
  lastError?: string;
};
