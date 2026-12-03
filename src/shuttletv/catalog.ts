import type { AnimeItem, EpisodeVideo, MediaItem, MediaType } from "./types";

export const MOVIE_GENRES = [
  "All",
  "Action",
  "Adventure",
  "Animation",
  "Biography",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Sport",
  "Thriller",
  "War",
  "Western",
] as const;

export const SERIES_GENRES = [
  ...MOVIE_GENRES,
  "Reality-TV",
  "Talk-Show",
  "Game-Show",
] as const;

export const ANIME_GENRES = [
  "All",
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mahou Shoujo",
  "Mecha",
  "Music",
  "Mystery",
  "Psychological",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
] as const;

export type CinemetaSort = "top" | "imdbRating" | "year";
export type AnimeSort = "POPULARITY_DESC" | "SCORE_DESC" | "TRENDING_DESC" | "START_DATE_DESC";

export const MOVIE_YEARS = Array.from({ length: 2026 - 1920 + 1 }, (_, i) => String(2026 - i));
export const SERIES_YEARS = Array.from({ length: 2026 - 1960 + 1 }, (_, i) => String(2026 - i));

export interface MediaPageResult {
  items: MediaItem[];
  page: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface AnimePageResult {
  items: AnimeItem[];
  page: number;
  lastPage: number;
  total: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const mediaPageCache = new Map<string, MediaPageResult>();
const animePageCache = new Map<string, AnimePageResult>();

export const MOVIE_FALLBACKS: Partial<MediaItem>[] = [
  {
    id: "tt15239678",
    name: "Dune: Part Two",
    type: "movie",
    year: "2024",
    genres: ["Sci-Fi", "Adventure"],
    description:
      "Paul Atreides unites with Chani and the Fremen on a warpath of revenge against the conspirators who destroyed his family.",
    poster: "https://images.metahub.space/poster/medium/tt15239678/img",
    backdrop: "https://images.metahub.space/background/medium/tt15239678/img",
  },
  {
    id: "tt0816692",
    name: "Interstellar",
    type: "movie",
    year: "2014",
    genres: ["Sci-Fi", "Drama"],
    description:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity’s survival.",
    poster: "https://images.metahub.space/poster/medium/tt0816692/img",
    backdrop: "https://images.metahub.space/background/medium/tt0816692/img",
  },
  {
    id: "tt1375666",
    name: "Inception",
    type: "movie",
    year: "2010",
    genres: ["Action", "Sci-Fi"],
    description:
      "A thief who steals corporate secrets through dream-sharing is given the inverse task of planting an idea into the mind of a C.E.O.",
    poster: "https://images.metahub.space/poster/medium/tt1375666/img",
    backdrop: "https://images.metahub.space/background/medium/tt1375666/img",
  },
  {
    id: "tt0468569",
    name: "The Dark Knight",
    type: "movie",
    year: "2008",
    genres: ["Action", "Crime"],
    description:
      "When the Joker wreaks havoc on Gotham, Batman faces one of the greatest psychological tests of his ability to fight injustice.",
    poster: "https://images.metahub.space/poster/medium/tt0468569/img",
  },
  { id: "tt1160419", name: "Dune", type: "movie", year: "2021", poster: "https://images.metahub.space/poster/medium/tt1160419/img" },
  { id: "tt6263850", name: "Deadpool & Wolverine", type: "movie", year: "2024", poster: "https://images.metahub.space/poster/medium/tt6263850/img" },
  { id: "tt0137523", name: "Fight Club", type: "movie", year: "1999", poster: "https://images.metahub.space/poster/medium/tt0137523/img" },
  { id: "tt0111161", name: "The Shawshank Redemption", type: "movie", year: "1994", poster: "https://images.metahub.space/poster/medium/tt0111161/img" },
  { id: "tt15398776", name: "Oppenheimer", type: "movie", year: "2023", poster: "https://images.metahub.space/poster/medium/tt15398776/img" },
  { id: "tt1877830", name: "The Batman", type: "movie", year: "2022", poster: "https://images.metahub.space/poster/medium/tt1877830/img" },
];

export const TV_RECOMMENDATION_FALLBACKS: Partial<MediaItem>[] = [
  {
    id: "tt0903747",
    name: "Breaking Bad",
    type: "series",
    year: "2008",
    genres: ["Crime", "Drama"],
    description:
      "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing methamphetamine to secure his family’s future.",
    poster: "https://images.metahub.space/poster/medium/tt0903747/img",
    backdrop: "https://images.metahub.space/background/medium/tt0903747/img",
  },
  {
    id: "tt12637874",
    name: "Fallout",
    type: "series",
    year: "2024",
    genres: ["Sci-Fi", "Action"],
    description:
      "In a retro-futuristic Los Angeles brought about by nuclear decimation, citizens live in underground bunkers to protect themselves.",
    poster: "https://images.metahub.space/poster/medium/tt12637874/img",
    backdrop: "https://images.metahub.space/background/medium/tt12637874/img",
  },
  {
    id: "tt4574334",
    name: "Stranger Things",
    type: "series",
    year: "2016",
    genres: ["Sci-Fi", "Drama"],
    poster: "https://images.metahub.space/poster/medium/tt4574334/img",
    backdrop: "https://images.metahub.space/background/medium/tt4574334/img",
  },
  {
    id: "tt3581920",
    name: "The Last of Us",
    type: "series",
    year: "2023",
    genres: ["Drama", "Action"],
    poster: "https://images.metahub.space/poster/medium/tt3581920/img",
    backdrop: "https://images.metahub.space/background/medium/tt3581920/img",
  },
  { id: "tt13443470", name: "Wednesday", type: "series", year: "2022", genres: ["Comedy", "Drama"], poster: "https://images.metahub.space/poster/medium/tt13443470/img" },
  { id: "tt7366338", name: "Chernobyl", type: "series", year: "2019", genres: ["Drama"], poster: "https://images.metahub.space/poster/medium/tt7366338/img" },
  { id: "tt1190634", name: "The Boys", type: "series", year: "2019", genres: ["Action", "Comedy"], poster: "https://images.metahub.space/poster/medium/tt1190634/img" },
  { id: "tt10919420", name: "Squid Game", type: "series", year: "2021", genres: ["Drama", "Action"], poster: "https://images.metahub.space/poster/medium/tt10919420/img" },
  { id: "tt0944947", name: "Game of Thrones", type: "series", year: "2011", genres: ["Drama", "Action"], poster: "https://images.metahub.space/poster/medium/tt0944947/img" },
  { id: "tt2442560", name: "Peaky Blinders", type: "series", year: "2013", genres: ["Crime", "Drama"], poster: "https://images.metahub.space/poster/medium/tt2442560/img" },
];

export function safeImageUrl(url?: string | null): string {
  return typeof url === "string" && /^https?:\/\//i.test(url) ? url : "";
}

export function formatMovieItem(m: any, forcedType?: MediaType): MediaItem {
  const id = String(m.imdb_id || m.id || "");
  return {
    id,
    name: m.name || m.title || "Untitled",
    type: forcedType || m.type || (m.first_air_date ? "series" : "movie"),
    description: m.description || m.overview || "",
    genres: Array.isArray(m.genres) ? m.genres : [],
    poster:
      m.poster ||
      (m.poster_path
        ? `https://image.tmdb.org/t/p/w300${m.poster_path}`
        : `https://images.metahub.space/poster/medium/${encodeURIComponent(id)}/img`),
    backdrop:
      m.background ||
      m.backdrop ||
      (id.startsWith("tt")
        ? `https://images.metahub.space/background/medium/${encodeURIComponent(id)}/img`
        : m.poster || ""),
    year: String(m.releaseInfo || m.year || m.release_date || "").slice(0, 4),
  };
}

export async function fetchMediaPage({
  type,
  page,
  sort = "top",
  genre = "All",
  year = "2025",
}: {
  type: MediaType;
  page: number;
  sort?: CinemetaSort;
  genre?: string;
  year?: string;
}): Promise<MediaPageResult> {
  const safePage = Math.max(1, Math.floor(page));
  const skip = (safePage - 1) * 50;
  const cacheKey = `${type}:${sort}:${genre}:${year}:${safePage}`;
  const cached = mediaPageCache.get(cacheKey);
  if (cached) return cached;

  const extraParts: string[] = [];
  if (sort === "year") {
    extraParts.push(`genre=${encodeURIComponent(year)}`);
  } else if (genre && genre !== "All") {
    extraParts.push(`genre=${encodeURIComponent(genre)}`);
  }
  if (skip > 0) {
    extraParts.push(`skip=${skip}`);
  }

  const extraPath = extraParts.length > 0 ? `/${extraParts.join("&")}` : "";
  const url = `https://v3-cinemeta.strem.io/catalog/${type}/${sort}${extraPath}.json`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const rawMetas: any[] = Array.isArray(data.metas) ? data.metas : [];
    const seen = new Set<string>();
    const items: MediaItem[] = [];
    for (const m of rawMetas) {
      const formatted = formatMovieItem(m, type);
      if (!formatted.id || seen.has(formatted.id)) continue;
      seen.add(formatted.id);
      items.push(formatted);
    }
    const result: MediaPageResult = {
      items,
      page: safePage,
      hasNextPage: rawMetas.length >= 45,
      hasPrevPage: safePage > 1,
    };
    mediaPageCache.set(cacheKey, result);
    return result;
  } catch {
    if (safePage === 1 && genre === "All" && sort === "top") {
      const fallbacks = (type === "movie" ? MOVIE_FALLBACKS : TV_RECOMMENDATION_FALLBACKS).map((x) =>
        formatMovieItem(x, type),
      );
      return { items: fallbacks, page: 1, hasNextPage: false, hasPrevPage: false };
    }
    return { items: [], page: safePage, hasNextPage: false, hasPrevPage: safePage > 1 };
  }
}

export async function fetchAnimePage({
  page,
  sort = "POPULARITY_DESC",
  genre = "All",
}: {
  page: number;
  sort?: AnimeSort;
  genre?: string;
}): Promise<AnimePageResult> {
  const safePage = Math.max(1, Math.floor(page));
  const cacheKey = `anime:${sort}:${genre}:${safePage}`;
  const cached = animePageCache.get(cacheKey);
  if (cached) return cached;

  const query = `
    query ($page: Int, $perPage: Int, $sort: [MediaSort], $genre: String) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          currentPage
          lastPage
          hasNextPage
        }
        media(type: ANIME, isAdult: false, sort: $sort, genre: $genre) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
        }
      }
    }
  `;

  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: {
          page: safePage,
          perPage: 50,
          sort: [sort],
          genre: genre && genre !== "All" ? genre : undefined,
        },
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const pageData = json?.data?.Page;
    const info = pageData?.pageInfo || {};
    const items: AnimeItem[] = Array.isArray(pageData?.media) ? pageData.media : [];
    const result: AnimePageResult = {
      items,
      page: info.currentPage || safePage,
      lastPage: info.lastPage || safePage,
      total: info.total || items.length,
      hasNextPage: Boolean(info.hasNextPage),
      hasPrevPage: safePage > 1,
    };
    animePageCache.set(cacheKey, result);
    return result;
  } catch {
    return {
      items: [],
      page: safePage,
      lastPage: safePage,
      total: 0,
      hasNextPage: false,
      hasPrevPage: safePage > 1,
    };
  }
}

export async function fetchCatalogData(): Promise<{
  movies: MediaItem[];
  topRatedMovies: MediaItem[];
  series: MediaItem[];
  topRatedSeries: MediaItem[];
  anime: AnimeItem[];
}> {
  const animeQuery = `
    query {
      Page (perPage: 20) {
        media (type: ANIME, isAdult: false, sort: POPULARITY_DESC) {
          id
          title { romaji english }
          coverImage { large }
          bannerImage
          episodes
        }
      }
    }
  `;

  const [movRes, movTopRes, serRes, serTopRes, aniRes] = await Promise.allSettled([
    fetch("https://v3-cinemeta.strem.io/catalog/movie/top.json"),
    fetch("https://v3-cinemeta.strem.io/catalog/movie/imdbRating.json"),
    fetch("https://v3-cinemeta.strem.io/catalog/series/top.json"),
    fetch("https://v3-cinemeta.strem.io/catalog/series/imdbRating.json"),
    fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: animeQuery }),
    }),
  ]);

  let movies = MOVIE_FALLBACKS.map((m) => formatMovieItem(m, "movie"));
  if (movRes.status === "fulfilled" && movRes.value.ok) {
    try {
      const d = await movRes.value.json();
      if (Array.isArray(d.metas) && d.metas.length) {
        movies = d.metas.slice(0, 20).map((m: any) => formatMovieItem(m, "movie"));
      }
    } catch {}
  }

  let topRatedMovies = [...movies].reverse();
  if (movTopRes.status === "fulfilled" && movTopRes.value.ok) {
    try {
      const d = await movTopRes.value.json();
      if (Array.isArray(d.metas) && d.metas.length) {
        topRatedMovies = d.metas.slice(0, 20).map((m: any) => formatMovieItem(m, "movie"));
      }
    } catch {}
  }

  let series = TV_RECOMMENDATION_FALLBACKS.map((s) => formatMovieItem(s, "series"));
  if (serRes.status === "fulfilled" && serRes.value.ok) {
    try {
      const d = await serRes.value.json();
      if (Array.isArray(d.metas) && d.metas.length) {
        series = d.metas.slice(0, 20).map((s: any) => formatMovieItem(s, "series"));
      }
    } catch {}
  }

  let topRatedSeries = [...series].reverse();
  if (serTopRes.status === "fulfilled" && serTopRes.value.ok) {
    try {
      const d = await serTopRes.value.json();
      if (Array.isArray(d.metas) && d.metas.length) {
        topRatedSeries = d.metas.slice(0, 20).map((s: any) => formatMovieItem(s, "series"));
      }
    } catch {}
  }

  let anime: AnimeItem[] = [];
  if (aniRes.status === "fulfilled" && aniRes.value.ok) {
    try {
      const d = await aniRes.value.json();
      if (d.data?.Page?.media) {
        anime = d.data.Page.media;
      }
    } catch {}
  }

  return { movies, topRatedMovies, series, topRatedSeries, anime };
}

export async function searchCatalog(query: string): Promise<{
  movieTvResults: MediaItem[];
  animeResults: AnimeItem[];
}> {
  const animeQuery = `
    query ($search: String) {
      Page (perPage: 24) {
        media (search: $search, type: ANIME, isAdult: false) {
          id
          title { romaji english }
          coverImage { large }
          episodes
        }
      }
    }
  `;

  const [mSearch, sSearch, aSearch] = await Promise.allSettled([
    fetch(`https://v3-cinemeta.strem.io/catalog/movie/top/search=${encodeURIComponent(query)}.json`),
    fetch(`https://v3-cinemeta.strem.io/catalog/series/top/search=${encodeURIComponent(query)}.json`),
    fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: animeQuery, variables: { search: query } }),
    }),
  ]);

  const movieTvResults: MediaItem[] = [];
  if (mSearch.status === "fulfilled" && mSearch.value.ok) {
    try {
      const d = await mSearch.value.json();
      if (Array.isArray(d.metas)) movieTvResults.push(...d.metas.map((m: any) => formatMovieItem(m, "movie")));
    } catch {}
  }
  if (sSearch.status === "fulfilled" && sSearch.value.ok) {
    try {
      const d = await sSearch.value.json();
      if (Array.isArray(d.metas)) movieTvResults.push(...d.metas.map((s: any) => formatMovieItem(s, "series")));
    } catch {}
  }

  if (movieTvResults.length === 0) {
    try {
      const tvRes = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
      if (tvRes.ok) {
        const tvData = await tvRes.json();
        tvData.slice(0, 12).forEach((t: any) => {
          if (t.show) {
            movieTvResults.push(
              formatMovieItem(
                {
                  id: t.show.externals?.imdb || `tvm-${t.show.id}`,
                  name: t.show.name,
                  poster: t.show.image?.medium || t.show.image?.original || "",
                  year: (t.show.premiered || "").slice(0, 4),
                },
                "series",
              ),
            );
          }
        });
      }
    } catch {}
  }

  let animeResults: AnimeItem[] = [];
  if (aSearch.status === "fulfilled" && aSearch.value.ok) {
    try {
      const d = await aSearch.value.json();
      if (d.data?.Page?.media) animeResults = d.data.Page.media;
    } catch {}
  }

  return { movieTvResults, animeResults };
}

const tmdbIdCache = new Map<string, number | null>();
const animeTmdbCache = new Map<number, { tmdbId: number | null; imdbId: string | null; isMovie: boolean }>();

export interface TitleLanguageEntry {
  code: string;
  baseCode: string;
  label: string;
  isOriginal: boolean;
  subtitleCount: number;
  localizedTitle?: string;
  dubVoices?: string[];
  hasAudioMirror: boolean;
}

export interface TitleLanguagesInfo {
  originalLanguages: string[];
  languages: TitleLanguageEntry[];
  russianProbe: {
    checked: boolean;
    available: boolean;
    voices: string[];
  };
  subtitleTotal: number;
}

const titleLanguagesCache = new Map<string, TitleLanguagesInfo>();

const ISO3_TO_CANONICAL: Record<string, string> = {
  eng: "en",
  spa: "es",
  por: "pt",
  pob: "pt-BR",
  fre: "fr",
  fra: "fr",
  rus: "ru",
  jpn: "ja",
  kor: "ko",
  zho: "zh",
  chi: "zh",
  zhs: "zh-Hans",
  zht: "zh-Hant",
  deu: "de",
  ger: "de",
  ita: "it",
  hin: "hi",
  ara: "ar",
  tur: "tr",
  pol: "pl",
  nld: "nl",
  dut: "nl",
  ukr: "uk",
  vie: "vi",
  tha: "th",
  ind: "id",
  msa: "ms",
  may: "ms",
  fas: "fa",
  per: "fa",
  heb: "he",
  ell: "el",
  gre: "el",
  ces: "cs",
  cze: "cs",
  hun: "hu",
  ron: "ro",
  rum: "ro",
  bul: "bg",
  hrv: "hr",
  srp: "sr",
  swe: "sv",
  nor: "no",
  dan: "da",
  fin: "fi",
  isl: "is",
  ice: "is",
  cat: "ca",
  eus: "eu",
  baq: "eu",
  glg: "gl",
  tgl: "tl",
  fil: "tl",
  ben: "bn",
  tel: "te",
  tam: "ta",
  mal: "ml",
  urd: "ur",
  pan: "pa",
  mar: "mr",
  slk: "sk",
  slo: "sk",
  slv: "sl",
  est: "et",
  lav: "lv",
  lit: "lt",
  mkd: "mk",
  mac: "mk",
  sqi: "sq",
  alb: "sq",
  bos: "bs",
  bel: "be",
  kat: "ka",
  geo: "ka",
  hye: "hy",
  arm: "hy",
  aze: "az",
  kaz: "kk",
  uzb: "uz",
  mon: "mn",
  mya: "my",
  bur: "my",
  khm: "km",
  lao: "lo",
  nep: "ne",
  sin: "si",
  tat: "tt",
  afr: "af",
  swa: "sw",
  amh: "am",
  kan: "kn",
  guj: "gu",
  epo: "eo",
  lat: "la",
};

const LANGUAGE_NAME_TO_CODE: Record<string, string> = {
  english: "en",
  spanish: "es",
  french: "fr",
  portuguese: "pt",
  russian: "ru",
  japanese: "ja",
  korean: "ko",
  chinese: "zh",
  mandarin: "zh",
  cantonese: "zh-Hant",
  german: "de",
  italian: "it",
  hindi: "hi",
  arabic: "ar",
  turkish: "tr",
  polish: "pl",
  dutch: "nl",
  ukrainian: "uk",
  vietnamese: "vi",
  thai: "th",
  indonesian: "id",
  malay: "ms",
  persian: "fa",
  hebrew: "he",
  greek: "el",
  czech: "cs",
  hungarian: "hu",
  romanian: "ro",
  bulgarian: "bg",
  croatian: "hr",
  serbian: "sr",
  swedish: "sv",
  norwegian: "no",
  danish: "da",
  finnish: "fi",
  icelandic: "is",
  catalan: "ca",
  tagalog: "tl",
  bengali: "bn",
  tamil: "ta",
  telugu: "te",
  urdu: "ur",
  slovak: "sk",
  slovenian: "sl",
};

const COUNTRY_TO_LANG: Record<string, string> = {
  "united states": "en",
  "united kingdom": "en",
  canada: "en",
  australia: "en",
  "new zealand": "en",
  ireland: "en",
  "south korea": "ko",
  korea: "ko",
  japan: "ja",
  france: "fr",
  spain: "es",
  mexico: "es",
  argentina: "es",
  colombia: "es",
  chile: "es",
  brazil: "pt-BR",
  portugal: "pt",
  germany: "de",
  austria: "de",
  switzerland: "de",
  italy: "it",
  russia: "ru",
  ukraine: "uk",
  india: "hi",
  china: "zh",
  taiwan: "zh-Hant",
  "hong kong": "zh-Hant",
  turkey: "tr",
  poland: "pl",
  netherlands: "nl",
  belgium: "fr",
  sweden: "sv",
  norway: "no",
  denmark: "da",
  finland: "fi",
  thailand: "th",
  vietnam: "vi",
  indonesia: "id",
  philippines: "tl",
  iran: "fa",
  israel: "he",
  egypt: "ar",
  "saudi arabia": "ar",
};

const CUSTOM_LANG_LABELS: Record<string, string> = {
  "pt-BR": "Portuguese (Brazil)",
  "zh-Hans": "Chinese (Simplified)",
  "zh-Hant": "Chinese (Traditional)",
};

let displayNamesInstance: Intl.DisplayNames | null = null;
function getDisplayNames(): Intl.DisplayNames | null {
  if (displayNamesInstance) return displayNamesInstance;
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
      displayNamesInstance = new Intl.DisplayNames(["en"], { type: "language" });
    }
  } catch {}
  return displayNamesInstance;
}

function normalizeLangCode(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const lower = cleaned.toLowerCase();
  if (lower === "x-jat" || lower === "und" || lower === "zxx" || lower === "bd") return null;
  if (ISO3_TO_CANONICAL[lower]) return ISO3_TO_CANONICAL[lower];
  if (LANGUAGE_NAME_TO_CODE[lower]) return LANGUAGE_NAME_TO_CODE[lower];
  if (lower === "pt-br" || lower === "pt_br") return "pt-BR";
  if (lower === "zh-hans" || lower === "zh_hans" || lower === "zh-cn") return "zh-Hans";
  if (lower === "zh-hant" || lower === "zh_hant" || lower === "zh-tw") return "zh-Hant";
  if (lower.includes("-")) {
    const [base] = lower.split("-");
    if (/^[a-z]{2,3}$/.test(base)) {
      return ISO3_TO_CANONICAL[base] || base;
    }
  }
  if (/^[a-z]{2}$/.test(lower)) return lower;
  return null;
}

function getLanguageLabel(code: string): string {
  if (CUSTOM_LANG_LABELS[code]) return CUSTOM_LANG_LABELS[code];
  const dn = getDisplayNames();
  if (dn) {
    try {
      const name = dn.of(code);
      if (name && name.toLowerCase() !== code.toLowerCase()) return name;
    } catch {}
  }
  return code.toUpperCase();
}

function getBaseLangCode(code: string): string {
  return code.split("-")[0].toLowerCase();
}

export async function fetchSeriesMeta(imdbId: string): Promise<{ videos: EpisodeVideo[]; tmdbId: number | null }> {
  let videos: EpisodeVideo[] = [];
  let tmdbId: number | null = null;

  if (/^\d+$/.test(imdbId)) {
    tmdbId = Number(imdbId);
  }

  try {
    const res = await fetch(`https://v3-cinemeta.strem.io/meta/series/${encodeURIComponent(imdbId)}.json`);
    if (res.ok) {
      const d = await res.json();
      if (d.meta?.moviedb_id) {
        const parsed = Number(d.meta.moviedb_id);
        if (Number.isFinite(parsed) && parsed > 0) {
          tmdbId = parsed;
          tmdbIdCache.set(`series:${imdbId}`, parsed);
        }
      }
      if (Array.isArray(d.meta?.videos) && d.meta.videos.length > 0) {
        videos = d.meta.videos;
      }
    }
  } catch {}

  if (videos.length === 0) {
    for (let s = 1; s <= 4; s++) {
      for (let e = 1; e <= 12; e++) {
        videos.push({ season: s, number: e, name: `Episode ${e}` });
      }
    }
  }

  return { videos, tmdbId };
}

export async function fetchSeriesEpisodes(imdbId: string): Promise<EpisodeVideo[]> {
  const { videos } = await fetchSeriesMeta(imdbId);
  return videos;
}

export async function fetchTmdbId(type: MediaType, id: string): Promise<number | null> {
  if (/^\d+$/.test(id)) return Number(id);
  const cacheKey = `${type}:${id}`;
  if (tmdbIdCache.has(cacheKey)) return tmdbIdCache.get(cacheKey) ?? null;

  try {
    const res = await fetch(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(id)}.json`);
    if (res.ok) {
      const d = await res.json();
      const parsed = Number(d.meta?.moviedb_id);
      if (Number.isFinite(parsed) && parsed > 0) {
        tmdbIdCache.set(cacheKey, parsed);
        return parsed;
      }
    }
  } catch {}

  tmdbIdCache.set(cacheKey, null);
  return null;
}

export async function fetchAnimeTmdbMapping(
  anilistId: number,
): Promise<{ tmdbId: number | null; imdbId: string | null; isMovie: boolean }> {
  const cached = animeTmdbCache.get(anilistId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.ani.zip/mappings?anilist_id=${encodeURIComponent(anilistId)}`);
    if (res.ok) {
      const d = await res.json();
      const rawTmdb = d?.mappings?.themoviedb_id;
      const parsed = rawTmdb ? Number(rawTmdb) : NaN;
      const rawImdb = typeof d?.mappings?.imdb_id === "string" && /^tt\d+/i.test(d.mappings.imdb_id)
        ? d.mappings.imdb_id
        : null;
      const isMovie = String(d?.mappings?.type || "").toUpperCase() === "MOVIE";
      if ((Number.isFinite(parsed) && parsed > 0) || rawImdb) {
        const result = {
          tmdbId: Number.isFinite(parsed) && parsed > 0 ? parsed : null,
          imdbId: rawImdb,
          isMovie,
        };
        animeTmdbCache.set(anilistId, result);
        return result;
      }
    }
  } catch {}

  const empty = { tmdbId: null, imdbId: null, isMovie: false };
  animeTmdbCache.set(anilistId, empty);
  return empty;
}

export async function fetchTitleLanguages(opts: {
  kind: "movie" | "series" | "anime";
  imdbId: string | null;
  tmdbId: number | null;
  animeId?: number;
  season?: number;
  episode?: number;
  isMovie?: boolean;
}): Promise<TitleLanguagesInfo> {
  const { kind, imdbId, tmdbId, animeId, season = 1, episode = 1, isMovie = false } = opts;
  const cacheKey = `${kind}:${isMovie ? "m" : "s"}:${imdbId || ""}:${tmdbId || ""}:${animeId || ""}:${season}:${episode}`;
  const cached = titleLanguagesCache.get(cacheKey);
  if (cached) return cached;

  const originalSet = new Set<string>();
  const subCounts = new Map<string, number>();
  const localizedTitles = new Map<string, string>();
  let russianProbe = { checked: false, available: false, voices: [] as string[] };

  const tasks: Promise<void>[] = [];

  // 1. Original spoken language & country metadata
  if (kind === "series" && imdbId) {
    tasks.push(
      (async () => {
        try {
          const r = await fetch(`https://api.tvmaze.com/lookup/shows?imdb=${encodeURIComponent(imdbId)}`);
          if (r.ok) {
            const show = await r.json();
            if (typeof show?.language === "string") {
              const code = normalizeLangCode(show.language);
              if (code) originalSet.add(code);
            }
          }
        } catch {}
      })(),
    );
  }

  if ((kind === "movie" || kind === "series") && imdbId) {
    tasks.push(
      (async () => {
        try {
          const r = await fetch(`https://v3-cinemeta.strem.io/meta/${kind}/${encodeURIComponent(imdbId)}.json`);
          if (r.ok) {
            const d = await r.json();
            if (typeof d?.meta?.language === "string") {
              for (const part of d.meta.language.split(",")) {
                const code = normalizeLangCode(part);
                if (code) originalSet.add(code);
              }
            }
            if (originalSet.size === 0 && typeof d?.meta?.country === "string") {
              for (const c of d.meta.country.split(",")) {
                const lang = COUNTRY_TO_LANG[c.trim().toLowerCase()];
                if (lang) {
                  originalSet.add(lang);
                  break;
                }
              }
            }
          }
        } catch {}
      })(),
    );
  }

  // 2. Anime original origin + AniZip localized languages
  if (kind === "anime" && animeId) {
    tasks.push(
      (async () => {
        try {
          const r = await fetch("https://graphql.anilist.co", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: "query ($id: Int) { Media(id: $id) { countryOfOrigin } }",
              variables: { id: animeId },
            }),
          });
          if (r.ok) {
            const j = await r.json();
            const origin = String(j?.data?.Media?.countryOfOrigin || "JP").toUpperCase();
            if (origin === "CN" || origin === "TW") originalSet.add("zh");
            else if (origin === "KR") originalSet.add("ko");
            else originalSet.add("ja");
          }
        } catch {
          originalSet.add("ja");
        }
      })(),
    );

    tasks.push(
      (async () => {
        try {
          const r = await fetch(`https://api.ani.zip/mappings?anilist_id=${encodeURIComponent(animeId)}`);
          if (r.ok) {
            const d = await r.json();
            const titles = d?.titles;
            if (titles && typeof titles === "object") {
              for (const [rawCode, titleVal] of Object.entries(titles)) {
                if (typeof titleVal !== "string" || !titleVal.trim()) continue;
                const norm = normalizeLangCode(rawCode);
                if (norm && !localizedTitles.has(norm)) {
                  localizedTitles.set(norm, titleVal.trim());
                }
              }
            }
          }
        } catch {}
      })(),
    );
  }

  // 3. Real per-title/per-episode OpenSubtitles v3 tracks
  if (imdbId) {
    const treatAsMovie = kind === "movie" || isMovie;
    const isSeriesLookup = !treatAsMovie && (kind === "series" || (kind === "anime" && season >= 1));
    const osUrl = treatAsMovie
      ? `https://opensubtitles-v3.strem.io/subtitles/movie/${encodeURIComponent(imdbId)}.json`
      : `https://opensubtitles-v3.strem.io/subtitles/series/${encodeURIComponent(imdbId)}:${season}:${episode}.json`;

    tasks.push(
      (async () => {
        try {
          const r = await fetch(osUrl);
          if (r.ok) {
            const d = await r.json();
            const subs: any[] = Array.isArray(d?.subtitles) ? d.subtitles : [];
            for (const sub of subs) {
              if (typeof sub?.lang !== "string") continue;
              const norm = normalizeLangCode(sub.lang);
              if (!norm) continue;
              subCounts.set(norm, (subCounts.get(norm) || 0) + 1);
            }
            // For anime episode > 1 if OpenSubtitles has no episode-specific entry, also check ep 1 mappings
            if (kind === "anime" && isSeriesLookup && subs.length === 0 && episode > 1) {
              const rFallback = await fetch(
                `https://opensubtitles-v3.strem.io/subtitles/series/${encodeURIComponent(imdbId)}:1:1.json`,
              );
              if (rFallback.ok) {
                const d2 = await rFallback.json();
                for (const sub of Array.isArray(d2?.subtitles) ? d2.subtitles : []) {
                  if (typeof sub?.lang !== "string") continue;
                  const norm = normalizeLangCode(sub.lang);
                  if (norm) subCounts.set(norm, (subCounts.get(norm) || 0) + 1);
                }
              }
            }
          }
        } catch {}
      })(),
    );

    // 4. Live Russian mirror (delivembd.ws) availability & voiceover probe
    const delivUrl = treatAsMovie
      ? `https://api.delivembd.ws/embed/imdb/${encodeURIComponent(imdbId)}`
      : `https://api.delivembd.ws/embed/imdb/${encodeURIComponent(imdbId)}?season=${season}&episode=${episode}`;

    tasks.push(
      (async () => {
        try {
          const r = await fetch(delivUrl);
          if (r.ok) {
            const html = await r.text();
            const match = html.match(/audio\s*:\s*\{\s*"names"\s*:\s*(\[[^\]]*\])/i);
            let voices: string[] = [];
            if (match?.[1]) {
              try {
                const parsed = JSON.parse(match[1]);
                if (Array.isArray(parsed)) {
                  voices = parsed.filter((v): v is string => typeof v === "string" && v.trim().length > 0);
                }
              } catch {}
            }
            russianProbe = { checked: true, available: true, voices };
          } else {
            russianProbe = { checked: true, available: false, voices: [] };
          }
        } catch {
          russianProbe = { checked: false, available: false, voices: [] };
        }
      })(),
    );
  }

  await Promise.allSettled(tasks);

  if (originalSet.size === 0 && kind === "anime") {
    originalSet.add("ja");
  }

  const allCodes = new Set<string>([
    ...originalSet,
    ...subCounts.keys(),
    ...localizedTitles.keys(),
  ]);

  if (russianProbe.available) {
    allCodes.add("ru");
  }
  if (kind === "anime") {
    allCodes.add("en");
  }

  let subtitleTotal = 0;
  for (const count of subCounts.values()) subtitleTotal += count;

  const dedicatedMirrorBases = new Set<string>();
  if (imdbId && (!russianProbe.checked || russianProbe.available)) dedicatedMirrorBases.add("ru");
  if (tmdbId || imdbId) dedicatedMirrorBases.add("fr");
  if (imdbId) dedicatedMirrorBases.add("es");
  if (tmdbId) dedicatedMirrorBases.add("pt");
  if (kind === "anime") {
    dedicatedMirrorBases.add("ja");
    dedicatedMirrorBases.add("en");
  }

  const entries: TitleLanguageEntry[] = Array.from(allCodes).map((code) => {
    const baseCode = getBaseLangCode(code);
    const isOriginal = originalSet.has(code) || originalSet.has(baseCode);
    const subtitleCount = subCounts.get(code) || 0;
    const dubVoices = baseCode === "ru" && russianProbe.available ? russianProbe.voices : undefined;
    const hasAudioMirror = isOriginal || dedicatedMirrorBases.has(baseCode);

    return {
      code,
      baseCode,
      label: getLanguageLabel(code),
      isOriginal,
      subtitleCount,
      localizedTitle: localizedTitles.get(code),
      dubVoices,
      hasAudioMirror,
    };
  });

  // Sort: Original languages first, then live-verified/dedicated mirror languages, then subtitle count desc, then alphabetical
  entries.sort((a, b) => {
    if (a.isOriginal !== b.isOriginal) return a.isOriginal ? -1 : 1;
    if (a.hasAudioMirror !== b.hasAudioMirror) return a.hasAudioMirror ? -1 : 1;
    if (a.subtitleCount !== b.subtitleCount) return b.subtitleCount - a.subtitleCount;
    return a.label.localeCompare(b.label);
  });

  const info: TitleLanguagesInfo = {
    originalLanguages: Array.from(originalSet),
    languages: entries,
    russianProbe,
    subtitleTotal,
  };

  titleLanguagesCache.set(cacheKey, info);
  return info;
}
