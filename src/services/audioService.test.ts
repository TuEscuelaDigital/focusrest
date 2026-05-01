import { describe, expect, it } from "vitest";
import {
  DEFAULT_AUDIO_SETTINGS,
  addAudioLink,
  getYoutubeEmbedUrl,
  isValidYoutubeUrl,
  markAudioFailed,
  markAudioPlaying,
  normalizeAudioSettings,
  prepareAudioForBreak,
  removeAudioLink,
  selectNextAudioLink,
  stopAudioPlayback,
} from "./audioService";
import type { AudioLink, AudioSettings } from "../types/audio";

function audioLink(id: string, title: string, url: string): AudioLink {
  return {
    id,
    title,
    url,
  };
}

function settingsWith(overrides: Partial<AudioSettings>): AudioSettings {
  return {
    ...DEFAULT_AUDIO_SETTINGS,
    ...overrides,
    links: {
      ...DEFAULT_AUDIO_SETTINGS.links,
      ...overrides.links,
    },
  };
}

describe("audioService", () => {
  it("accepts supported YouTube URL formats", () => {
    expect(isValidYoutubeUrl("https://www.youtube.com/watch?v=abc123")).toBe(
      true,
    );
    expect(isValidYoutubeUrl("https://youtu.be/abc123")).toBe(true);
    expect(
      isValidYoutubeUrl("https://www.youtube.com/playlist?list=PL123"),
    ).toBe(true);
    expect(isValidYoutubeUrl("https://music.youtube.com/watch?v=abc123")).toBe(
      true,
    );
  });

  it("rejects empty, non-https, and non-YouTube URLs", () => {
    expect(isValidYoutubeUrl("")).toBe(false);
    expect(isValidYoutubeUrl("http://www.youtube.com/watch?v=abc123")).toBe(
      false,
    );
    expect(isValidYoutubeUrl("https://example.com/watch?v=abc123")).toBe(false);
    expect(isValidYoutubeUrl("https://www.youtube.com/watch")).toBe(false);
  });

  it("converts watch URLs to YouTube embed URLs", () => {
    expect(
      getYoutubeEmbedUrl("https://www.youtube.com/watch?v=abc123", {
        autoplay: true,
      }),
    ).toBe(
      "https://www.youtube.com/embed/abc123?autoplay=1&controls=0&modestbranding=1&enablejsapi=0",
    );
  });

  it("converts youtu.be URLs to YouTube embed URLs", () => {
    expect(getYoutubeEmbedUrl("https://youtu.be/abc123")).toBe(
      "https://www.youtube.com/embed/abc123?autoplay=0&controls=0&modestbranding=1&enablejsapi=0",
    );
  });

  it("converts music.youtube watch URLs to YouTube embed URLs", () => {
    expect(getYoutubeEmbedUrl("https://music.youtube.com/watch?v=abc123")).toBe(
      "https://www.youtube.com/embed/abc123?autoplay=0&controls=0&modestbranding=1&enablejsapi=0",
    );
  });

  it("converts playlist URLs to YouTube videoseries embed URLs", () => {
    expect(
      getYoutubeEmbedUrl("https://www.youtube.com/playlist?list=PL123"),
    ).toBe(
      "https://www.youtube.com/embed/videoseries?list=PL123&autoplay=0&controls=0&modestbranding=1&enablejsapi=0",
    );
  });

  it("returns null for invalid or incomplete YouTube embed URLs", () => {
    expect(getYoutubeEmbedUrl("https://example.com/watch?v=abc123")).toBeNull();
    expect(getYoutubeEmbedUrl("https://www.youtube.com/watch")).toBeNull();
    expect(getYoutubeEmbedUrl("https://www.youtube.com/playlist")).toBeNull();
  });

  it("adds audio with sanitized title and URL to the requested category", () => {
    const result = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "MUSIC",
      " Playlist foco ",
      " https://youtu.be/abc123 ",
      () => "audio-1",
    );

    expect(result.error).toBeUndefined();
    expect(result.settings.links.music).toEqual([
      {
        id: "audio-1",
        title: "Playlist foco",
        url: "https://youtu.be/abc123",
      },
    ]);
    expect(result.settings.links.relaxSound).toEqual([]);
  });

  it("rejects an empty audio title", () => {
    const result = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "MUSIC",
      "   ",
      "https://youtu.be/abc123",
    );

    expect(result.error).toBe("Ingresa un nombre para el audio.");
    expect(result.settings.links.music).toEqual([]);
  });

  it("rejects an empty audio URL", () => {
    const result = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "MUSIC",
      "Playlist foco",
      "   ",
    );

    expect(result.error).toBe("Ingresa un link de YouTube.");
    expect(result.settings.links.music).toEqual([]);
  });

  it("rejects invalid YouTube URLs", () => {
    const result = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "MUSIC",
      "Playlist foco",
      "https://example.com/watch?v=abc123",
    );

    expect(result.error).toBe("Usa un link válido de YouTube.");
  });

  it("rejects duplicate URLs inside the same category", () => {
    const firstResult = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "RELAX_SOUND",
      "Lluvia suave",
      "https://youtu.be/abc123",
      () => "audio-1",
    );
    const secondResult = addAudioLink(
      firstResult.settings,
      "RELAX_SOUND",
      "Otra lluvia",
      "https://youtu.be/abc123",
      () => "audio-2",
    );

    expect(secondResult.error).toBe(
      "Este link ya está cargado en esta categoría.",
    );
    expect(secondResult.settings.links.relaxSound).toHaveLength(1);
  });

  it("allows the same URL in a different category", () => {
    const firstResult = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "RELAX_SOUND",
      "Lluvia suave",
      "https://youtu.be/abc123",
      () => "audio-1",
    );
    const secondResult = addAudioLink(
      firstResult.settings,
      "MUSIC",
      "Playlist foco",
      "https://youtu.be/abc123",
      () => "audio-2",
    );

    expect(secondResult.error).toBeUndefined();
    expect(secondResult.settings.links.relaxSound).toHaveLength(1);
    expect(secondResult.settings.links.music).toHaveLength(1);
  });

  it("removes audio links from the requested category by id", () => {
    const firstResult = addAudioLink(
      DEFAULT_AUDIO_SETTINGS,
      "MUSIC",
      "Playlist foco",
      "https://youtu.be/abc123",
      () => "audio-1",
    );
    const nextSettings = removeAudioLink(firstResult.settings, "MUSIC", "audio-1");

    expect(nextSettings.links.music).toEqual([]);
  });

  it("returns DISABLED when preparing break audio with audio off", () => {
    const runtime = prepareAudioForBreak(DEFAULT_AUDIO_SETTINGS);

    expect(runtime.playbackStatus).toBe("DISABLED");
    expect(runtime.currentLink).toBeUndefined();
  });

  it("returns NO_LINKS when audio is on without links", () => {
    const runtime = prepareAudioForBreak(
      settingsWith({
        enabled: true,
      }),
    );

    expect(runtime.playbackStatus).toBe("NO_LINKS");
    expect(runtime.currentLink).toBeUndefined();
  });

  it("selects a MUSIC audio object when MUSIC is selected", () => {
    const music = audioLink("music", "Playlist foco", "https://youtu.be/music");
    const relax = audioLink("relax", "Lluvia suave", "https://youtu.be/relax");
    const runtime = prepareAudioForBreak(
      settingsWith({
        enabled: true,
        selectedCategory: "MUSIC",
        links: {
          music: [music],
          relaxSound: [relax],
        },
      }),
    );

    expect(runtime.playbackStatus).toBe("IDLE");
    expect(runtime.currentLink).toEqual(music);
    expect(runtime.selectedCategory).toBe("MUSIC");
  });

  it("selects a RELAX_SOUND audio object when RELAX_SOUND is selected", () => {
    const music = audioLink("music", "Playlist foco", "https://youtu.be/music");
    const relax = audioLink("relax", "Lluvia suave", "https://youtu.be/relax");
    const runtime = prepareAudioForBreak(
      settingsWith({
        enabled: true,
        selectedCategory: "RELAX_SOUND",
        links: {
          music: [music],
          relaxSound: [relax],
        },
      }),
    );

    expect(runtime.currentLink).toEqual(relax);
    expect(runtime.selectedCategory).toBe("RELAX_SOUND");
  });

  it("selects the first audio predictably when randomizeOnBreak is false", () => {
    const first = audioLink("first", "Primero", "https://youtu.be/first");
    const second = audioLink("second", "Segundo", "https://youtu.be/second");
    const runtime = prepareAudioForBreak(
      settingsWith({
        enabled: true,
        randomizeOnBreak: false,
        selectedCategory: "MUSIC",
        links: {
          music: [first, second],
          relaxSound: [],
        },
      }),
      0.99,
    );

    expect(runtime.currentLink).toEqual(first);
  });

  it("next keeps the same audio when only one is available", () => {
    const only = audioLink("only", "Único", "https://youtu.be/only");
    const settings = settingsWith({
      enabled: true,
      selectedCategory: "MUSIC",
      links: {
        music: [only],
        relaxSound: [],
      },
    });
    const runtime = selectNextAudioLink(settings, {
      playbackStatus: "IDLE",
      selectedCategory: "MUSIC",
      currentLink: only,
    });

    expect(runtime.currentLink).toEqual(only);
  });

  it("next selects another audio when multiple are available", () => {
    const first = audioLink("first", "Primero", "https://youtu.be/first");
    const second = audioLink("second", "Segundo", "https://youtu.be/second");
    const settings = settingsWith({
      enabled: true,
      selectedCategory: "MUSIC",
      links: {
        music: [first, second],
        relaxSound: [],
      },
    });
    const runtime = selectNextAudioLink(settings, {
      playbackStatus: "IDLE",
      selectedCategory: "MUSIC",
      currentLink: first,
    });

    expect(runtime.currentLink).toEqual(second);
  });

  it("next keeps PLAYING status when audio was already playing", () => {
    const first = audioLink("first", "Primero", "https://youtu.be/first");
    const second = audioLink("second", "Segundo", "https://youtu.be/second");
    const settings = settingsWith({
      enabled: true,
      selectedCategory: "MUSIC",
      links: {
        music: [first, second],
        relaxSound: [],
      },
    });
    const runtime = selectNextAudioLink(settings, {
      playbackStatus: "PLAYING",
      selectedCategory: "MUSIC",
      currentLink: first,
    });

    expect(runtime.playbackStatus).toBe("PLAYING");
    expect(runtime.currentLink).toEqual(second);
  });

  it("migrates old string URL arrays to named audio objects", () => {
    const settings = normalizeAudioSettings({
      links: {
        music: ["https://youtu.be/first", "not-a-url"] as unknown as AudioLink[],
        relaxSound: [
          "https://youtu.be/relax",
        ] as unknown as AudioLink[],
      },
    });

    expect(settings.links.music).toEqual([
      {
        id: "legacy-music-1",
        title: "Audio 1",
        url: "https://youtu.be/first",
      },
    ]);
    expect(settings.links.relaxSound).toEqual([
      {
        id: "legacy-relaxSound-1",
        title: "Audio 1",
        url: "https://youtu.be/relax",
      },
    ]);
  });

  it("markAudioPlaying changes status to PLAYING", () => {
    const runtime = markAudioPlaying({
      playbackStatus: "IDLE",
      selectedCategory: "MUSIC",
      currentLink: audioLink("music", "Playlist foco", "https://youtu.be/music"),
    });

    expect(runtime.playbackStatus).toBe("PLAYING");
  });

  it("markAudioFailed changes status to FAILED with an error", () => {
    const runtime = markAudioFailed(
      {
        playbackStatus: "PLAYING",
        selectedCategory: "MUSIC",
        currentLink: audioLink(
          "music",
          "Playlist foco",
          "https://youtu.be/music",
        ),
      },
      "No se pudo preparar el audio.",
    );

    expect(runtime.playbackStatus).toBe("FAILED");
    expect(runtime.lastError).toBe("No se pudo preparar el audio.");
  });

  it("stopAudioPlayback leaves a selected audio ready without playing", () => {
    const relax = audioLink("relax", "Lluvia suave", "https://youtu.be/relax");
    const runtime = stopAudioPlayback({
      playbackStatus: "PLAYING",
      selectedCategory: "RELAX_SOUND",
      currentLink: relax,
      lastError: "previous error",
    });

    expect(runtime.playbackStatus).toBe("IDLE");
    expect(runtime.currentLink).toEqual(relax);
    expect(runtime.lastError).toBeUndefined();
  });
});
