export type NavView =
  | "all"
  | "movie"
  | "series"
  | "anime"
  | "search"
  | "list"
  | "chat"
  | "promo"
  | "dmca"
  | "terms"
  | "privacy";

export type DockNavView = "all" | "movie" | "series" | "anime" | "list" | "chat";

export type MediaType = "movie" | "series";

export interface MediaItem {
  id: string;
  name: string;
  type: MediaType;
  description: string;
  genres: string[];
  poster: string;
  backdrop: string;
  year: string;
}

export interface AnimeItem {
  id: number;
  title?: {
    romaji?: string | null;
    english?: string | null;
  };
  coverImage?: {
    large?: string | null;
  };
  bannerImage?: string | null;
  episodes?: number | null;
  kind?: "anime";
  name?: string;
  poster?: string;
}

export interface WatchlistItem {
  id: string | number;
  name: string;
  type?: MediaType;
  kind?: "anime";
  description?: string;
  genres?: string[];
  poster: string;
  backdrop?: string;
  year?: string;
  episodes?: number;
}

export interface HeroSpotlight {
  title: string;
  meta: string;
  summary: string;
  backdrop: string;
  poster: string;
  raw: WatchlistItem;
  onPlay: () => void;
}

export interface EpisodeVideo {
  season: number;
  number: number;
  name?: string;
}

export interface StreamingPlatformDef {
  id: string;
  name: string;
  accent: string;
  seeds: Partial<MediaItem>[];
}

export interface AnimePlatformDef {
  id: string;
  name: string;
  accent: string;
  ids: number[];
  fallbacks: AnimeItem[];
}

export interface MediaLanguageOption {
  code: string;
  baseCode: string;
  label: string;
  isOriginal: boolean;
  subtitleCount: number;
  localizedTitle?: string;
  dubVoices?: string[];
  hasAudioMirror: boolean;
}

export interface RussianProbeResult {
  checked: boolean;
  available: boolean;
  voices: string[];
}

export interface MediaTitleSupport {
  originalLanguages: string[];
  languages: MediaLanguageOption[];
  russianProbe: RussianProbeResult;
  subtitleTotal: number;
}
