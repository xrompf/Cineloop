import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "../../app/ui";
import {
  fetchAnimeTmdbMapping,
  fetchSeriesMeta,
  fetchTitleLanguages,
  fetchTmdbId,
  type TitleLanguageEntry,
  type TitleLanguagesInfo,
} from "../catalog";
import type { EpisodeVideo, MediaItem } from "../types";

export type PlayerSession =
  | {
      kind: "media";
      item: MediaItem;
    }
  | {
      kind: "anime";
      id: number;
      title: string;
      episodes: number;
      startEp: number;
    };

interface PlayerWorkspaceProps {
  session: PlayerSession;
  animeType: "sub" | "dub";
  onChangeAnimeType: (type: "sub" | "dub") => void;
  onClose: () => void;
}

type ServerId =
  | "megaplay"
  | "best"
  | "russian"
  | "french"
  | "vidlux"
  | "cinesrc"
  | "spanish"
  | "portugues"
  | "2embed"
  | "autoembed"
  | "vidzee"
  | "vidlink"
  | "111movies"
  | "vidfast"
  | "nontongo"
  | "peachify"
  | "vidrock"
  | "vidstorm"
  | "vembed"
  | "vidsrcmov"
  | "smashy";

type ServerCategory = "recommended" | "languages" | "standard";
type ServerTab = "all" | ServerCategory;

interface ServerDef {
  id: ServerId;
  label: string;
  meta: string;
  category: ServerCategory;
  hasAds?: boolean;
  dedicatedLangs?: string[];
  supportsOriginalAudio?: boolean;
  supportsMultiSub?: boolean;
}

const STREAM_SERVERS: ServerDef[] = [
  // Recommended / clean servers
  {
    id: "best",
    label: "Best Server",
    meta: "Auto HD · Multi-Sub",
    category: "recommended",
    supportsOriginalAudio: true,
    supportsMultiSub: true,
  },
  {
    id: "vidlux",
    label: "VidLux",
    meta: "Fast · Multi-Sub",
    category: "recommended",
    supportsOriginalAudio: true,
    supportsMultiSub: true,
  },
  {
    id: "cinesrc",
    label: "CineSrc",
    meta: "Direct · Multi-Sub",
    category: "recommended",
    supportsOriginalAudio: true,
    supportsMultiSub: true,
  },

  // Regional / Language servers
  {
    id: "russian",
    label: "Russian",
    meta: "RU Dub / Audio",
    category: "languages",
    dedicatedLangs: ["ru"],
  },
  {
    id: "french",
    label: "French",
    meta: "VF / VOSTFR",
    category: "languages",
    dedicatedLangs: ["fr"],
  },
  {
    id: "spanish",
    label: "Spanish",
    meta: "ES / LAT · Ads",
    category: "languages",
    hasAds: true,
    dedicatedLangs: ["es"],
  },
  {
    id: "portugues",
    label: "Portugues",
    meta: "PT-BR · Ads",
    category: "languages",
    hasAds: true,
    dedicatedLangs: ["pt"],
  },

  // Standard servers (contains ads)
  { id: "2embed", label: "2embed.cc", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "autoembed", label: "Autoembed", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidzee", label: "Vidzee", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidlink", label: "VidLink", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "111movies", label: "111Movies", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidfast", label: "Vidfast", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "nontongo", label: "Nontongo", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "peachify", label: "Peachify", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidrock", label: "Vidrock", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidstorm", label: "Vidstorm", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vembed", label: "Vembed", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidsrcmov", label: "VidSrcMov", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "smashy", label: "Smashy", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
];

function buildServerUrl(
  server: ServerId,
  opts: {
    isTv: boolean;
    tmdbId: number | null;
    imdbId: string | null;
    rawId: string;
    season: number;
    episode: number;
    animeId?: number;
    animeEp?: number;
    animeType?: "sub" | "dub";
  },
): string {
  const { isTv, tmdbId, imdbId, rawId, season, episode, animeId, animeEp, animeType } = opts;
  const s = encodeURIComponent(season);
  const e = encodeURIComponent(episode);
  const ePad = String(episode).padStart(2, "0");
  const t = tmdbId ? encodeURIComponent(tmdbId) : "";
  const im = imdbId ? encodeURIComponent(imdbId) : "";
  const preferred = t || im || encodeURIComponent(rawId);

  switch (server) {
    case "megaplay":
      return animeId
        ? `https://megaplay.buzz/stream/ani/${encodeURIComponent(animeId)}/${encodeURIComponent(animeEp || 1)}/${encodeURIComponent(animeType || "sub")}`
        : "";
    case "best":
      if (!t) return "";
      return isTv
        ? `https://ishowstream.cc/embed/tv/${t}/${s}/${e}?branding=CouchLoop&back=false`
        : `https://ishowstream.cc/embed/movie/${t}?branding=CouchLoop&back=false`;
    case "russian":
      if (!im) return "";
      return isTv
        ? `https://api.delivembd.ws/embed/imdb/${im}?season=${s}&episode=${e}`
        : `https://api.delivembd.ws/embed/imdb/${im}`;
    case "french":
      if (!t && !im) return "";
      return isTv
        ? `https://frembed.hair/api/serie.php?id=${t || im}&sa=${s}&epi=${e}`
        : `https://frembed.hair/api/film.php?id=${t || im}`;
    case "vidlux":
      if (!t) return "";
      return isTv
        ? `https://vidlux.site/embed/tv/${t}/${s}/${e}`
        : `https://vidlux.site/embed/movie/${t}`;
    case "cinesrc":
      if (!t) return "";
      return isTv
        ? `https://cinesrc.st/embed/tv/${t}?s=${s}&e=${e}`
        : `https://cinesrc.st/embed/movie/${t}`;
    case "spanish":
      if (!im) return "";
      return isTv
        ? `https://embed69.org/f/${im}-${s}x${ePad}`
        : `https://embed69.org/f/${im}`;
    case "portugues":
      if (!t) return "";
      return isTv
        ? `https://superflixapi.lat/serie/${t}/${s}/${e}`
        : `https://superflixapi.lat/filme/${t}`;
    case "2embed":
      if (!t && !im) return "";
      return isTv
        ? `https://www.2embed.cc/embedtv/${t || im}&s=${s}&e=${e}`
        : `https://www.2embed.cc/embed/${t || im}`;
    case "autoembed":
      if (t) {
        return isTv
          ? `https://autoembed.me/tv/tmdb/${t}-${s}-${e}`
          : `https://autoembed.me/movie/tmdb/${t}`;
      }
      if (im) {
        return isTv
          ? `https://autoembed.me/tv/imdb/${im}-${s}-${e}`
          : `https://autoembed.me/movie/imdb/${im}`;
      }
      return "";
    case "vidzee":
      if (!t) return "";
      return isTv
        ? `https://player.vidzee.wtf/embed/tv/${t}/${s}/${e}`
        : `https://player.vidzee.wtf/embed/movie/${t}`;
    case "vidlink":
      if (!preferred) return "";
      return isTv
        ? `https://vidlink.pro/tv/${preferred}/${s}/${e}`
        : `https://vidlink.pro/movie/${preferred}`;
    case "111movies":
      if (!t) return "";
      return isTv
        ? `https://111movies.net/tv/${t}/${s}/${e}`
        : `https://111movies.net/movie/${t}`;
    case "vidfast":
      if (!t) return "";
      return isTv
        ? `https://vidfast.pro/tv/${t}/${s}/${e}`
        : `https://vidfast.pro/movie/${t}`;
    case "nontongo":
      if (!t) return "";
      return isTv
        ? `https://www.nontongo.win/embed/tv/${t}/${s}/${e}`
        : `https://www.nontongo.win/embed/movie/${t}`;
    case "peachify":
      if (!t) return "";
      return isTv
        ? `https://peachify.net/embed/tv/${t}/${s}/${e}`
        : `https://peachify.net/embed/movie/${t}`;
    case "vidrock":
      if (!t) return "";
      return isTv
        ? `https://vidrock.net/tv/${t}/${s}/${e}`
        : `https://vidrock.net/movie/${t}`;
    case "vidstorm":
      if (!t) return "";
      return isTv
        ? `https://vidstorm.to/tv/${t}/${s}/${e}`
        : `https://vidstorm.to/movie/${t}`;
    case "vembed":
      if (t) {
        return isTv
          ? `https://vsembed.ru/embed/tv?tmdb=${t}&season=${s}&episode=${e}`
          : `https://vsembed.ru/embed/movie?tmdb=${t}`;
      }
      if (im) {
        return isTv
          ? `https://vsembed.ru/embed/tv?imdb=${im}&season=${s}&episode=${e}`
          : `https://vsembed.ru/embed/movie?imdb=${im}`;
      }
      return "";
    case "vidsrcmov":
      if (!t && !im) return "";
      return isTv
        ? `https://vidsrc.mov/embed/tv/${t || im}/${s}/${e}`
        : `https://vidsrc.mov/embed/movie/${t || im}`;
    case "smashy":
      if (!preferred) return "";
      return isTv
        ? `https://player.smashystream.com/tv/${preferred}?s=${s}&e=${e}`
        : `https://player.smashystream.com/movie/${preferred}`;
  }
}

export function PlayerWorkspace({
  session,
  animeType,
  onChangeAnimeType,
  onClose,
}: PlayerWorkspaceProps) {
  const [movieServer, setMovieServer] = useState<ServerId>("best");
  const [animeServer, setAnimeServer] = useState<ServerId>("megaplay");
  const [serverTab, setServerTab] = useState<ServerTab>("all");
  const [standardExpanded, setStandardExpanded] = useState(true);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [seriesVideos, setSeriesVideos] = useState<EpisodeVideo[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  const [tmdbId, setTmdbId] = useState<number | null>(null);
  const [animeImdbId, setAnimeImdbId] = useState<string | null>(null);
  const [animeIsMovie, setAnimeIsMovie] = useState(false);
  const [resolvingIds, setResolvingIds] = useState(false);

  const [titleLanguages, setTitleLanguages] = useState<TitleLanguagesInfo | null>(null);
  const [loadingLanguages, setLoadingLanguages] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string>("all");
  const [showAllLangs, setShowAllLangs] = useState(false);

  const [animeEp, setAnimeEp] = useState(session.kind === "anime" ? session.startEp : 1);
  const panelRef = useRef<HTMLElement>(null);
  const epListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panelRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power3.out", clearProps: "transform" },
      );
    }, panelRef);
    return () => ctx.revert();
  }, [session]);

  useEffect(() => {
    if (!epListRef.current || loadingEpisodes || prefersReducedMotion()) return;
    const btns = epListRef.current.querySelectorAll(".stv-ep-btn");
    if (!btns.length) return;
    const tween = gsap.fromTo(
      btns,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.3, stagger: 0.015, ease: "power2.out", clearProps: "transform" },
    );
    return () => {
      tween.kill();
    };
  }, [season, loadingEpisodes, session]);

  useEffect(() => {
    let alive = true;
    setTmdbId(null);
    setAnimeImdbId(null);
    setAnimeIsMovie(false);

    if (session.kind === "media") {
      setSeason(1);
      setEpisode(1);
      if (session.item.type === "series") {
        setLoadingEpisodes(true);
        setResolvingIds(true);
        setSeriesVideos([]);
        fetchSeriesMeta(session.item.id).then(({ videos, tmdbId: resolved }) => {
          if (!alive) return;
          setSeriesVideos(videos);
          setTmdbId(resolved);
          setLoadingEpisodes(false);
          setResolvingIds(false);
        });
      } else {
        setSeriesVideos([]);
        setLoadingEpisodes(false);
        setResolvingIds(true);
        fetchTmdbId("movie", session.item.id).then((resolved) => {
          if (!alive) return;
          setTmdbId(resolved);
          setResolvingIds(false);
        });
      }
    } else {
      setAnimeEp(session.startEp || 1);
      setResolvingIds(true);
      fetchAnimeTmdbMapping(session.id).then((mapping) => {
        if (!alive) return;
        setTmdbId(mapping.tmdbId);
        setAnimeImdbId(mapping.imdbId);
        setAnimeIsMovie(mapping.isMovie);
        setResolvingIds(false);
      });
    }

    return () => {
      alive = false;
    };
  }, [session]);

  useEffect(() => {
    setSelectedLang("all");
    setShowAllLangs(false);
    setTitleLanguages(null);
  }, [session]);

  const isMedia = session.kind === "media";
  const mediaImdb = isMedia && /^tt\d+/i.test(session.item.id) ? session.item.id : null;
  const resolvedImdb = isMedia ? mediaImdb : animeImdbId;
  const currentSeason = isMedia ? season : 1;
  const currentEpisode = isMedia ? episode : animeEp;
  const currentKind: "movie" | "series" | "anime" = isMedia ? session.item.type : "anime";

  useEffect(() => {
    if (resolvingIds) return;
    let alive = true;
    setLoadingLanguages(true);
    fetchTitleLanguages({
      kind: currentKind,
      imdbId: resolvedImdb,
      tmdbId,
      animeId: isMedia ? undefined : session.id,
      season: currentSeason,
      episode: currentEpisode,
      isMovie: isMedia ? currentKind === "movie" : animeIsMovie,
    })
      .then((info) => {
        if (!alive) return;
        setTitleLanguages(info);
        setLoadingLanguages(false);
      })
      .catch(() => {
        if (!alive) return;
        setLoadingLanguages(false);
      });

    return () => {
      alive = false;
    };
  }, [resolvingIds, currentKind, resolvedImdb, tmdbId, isMedia, session, currentSeason, currentEpisode, animeIsMovie]);

  const seasons = useMemo(() => {
    const s = Array.from(new Set(seriesVideos.map((v) => v.season).filter((n) => n > 0))).sort((a, b) => a - b);
    return s.length > 0 ? s : [1];
  }, [seriesVideos]);

  const episodesForSeason = useMemo(() => {
    const eps = seriesVideos.filter((v) => v.season === season);
    if (eps.length > 0) return eps;
    return Array.from({ length: 12 }, (_, i) => ({
      season,
      number: i + 1,
      name: `Episode ${i + 1}`,
    }));
  }, [seriesVideos, season]);

  const activeServer = session.kind === "media" ? movieServer : animeServer;
  const activeServerLabel =
    activeServer === "megaplay"
      ? `MegaPlay (${animeType === "sub" ? "Sub" : "Dub"})`
      : STREAM_SERVERS.find((s) => s.id === activeServer)?.label || activeServer;

  const title = isMedia
    ? session.item.type === "series"
      ? `${session.item.name} (S${season}:E${episode})`
      : session.item.name
    : session.title;

  const urlContext = {
    isTv: isMedia ? session.item.type === "series" : !animeIsMovie,
    tmdbId,
    imdbId: resolvedImdb,
    rawId: isMedia ? session.item.id : String(session.id),
    season: currentSeason,
    episode: currentEpisode,
    animeId: isMedia ? undefined : session.id,
    animeEp: isMedia ? undefined : animeEp,
    animeType,
  };

  const streamUrl = buildServerUrl(activeServer, urlContext);

  const selectedLangEntry: TitleLanguageEntry | null = useMemo(() => {
    if (selectedLang === "all" || !titleLanguages) return null;
    return titleLanguages.languages.find((l) => l.code === selectedLang) || null;
  }, [selectedLang, titleLanguages]);

  type MirrorSupportStatus = {
    available: boolean;
    matchKind: "audio" | "original" | "subs" | "none";
    badgeText?: string;
    unavailableReason?: string;
  };

  const getMirrorSupport = (
    srvId: ServerId,
    def?: ServerDef,
    megaMode?: "sub" | "dub",
  ): MirrorSupportStatus => {
    const canBuild = Boolean(
      buildServerUrl(srvId, {
        ...urlContext,
        animeType: megaMode || animeType,
      }),
    );

    if (!canBuild) {
      return {
        available: false,
        matchKind: "none",
        unavailableReason: resolvingIds ? "Checking ID..." : "No ID match",
      };
    }

    if (srvId === "russian" && titleLanguages?.russianProbe.checked && !titleLanguages.russianProbe.available) {
      return {
        available: false,
        matchKind: "none",
        unavailableReason: "Not in RU mirror",
      };
    }

    if (!selectedLangEntry) {
      if (
        srvId === "russian" &&
        titleLanguages?.russianProbe.checked &&
        titleLanguages.russianProbe.available &&
        titleLanguages.russianProbe.voices.length > 0
      ) {
        return {
          available: true,
          matchKind: "none",
          badgeText: `${titleLanguages.russianProbe.voices.length} RU tracks`,
        };
      }
      return { available: true, matchKind: "none" };
    }

    const base = selectedLangEntry.baseCode;

    if (srvId === "megaplay") {
      if (megaMode === "dub" && base === "en") {
        return { available: true, matchKind: "audio", badgeText: "EN Dub" };
      }
      if (megaMode === "sub") {
        if (selectedLangEntry.isOriginal) {
          return { available: true, matchKind: "original", badgeText: "Original Audio" };
        }
        if (base === "en") {
          return { available: true, matchKind: "subs", badgeText: "EN Subs" };
        }
      }
      return { available: true, matchKind: "none" };
    }

    if (def?.dedicatedLangs?.includes(base)) {
      if (base === "ru" && selectedLangEntry.dubVoices && selectedLangEntry.dubVoices.length > 0) {
        return {
          available: true,
          matchKind: "audio",
          badgeText: `${selectedLangEntry.dubVoices.length} RU Voices`,
        };
      }
      return { available: true, matchKind: "audio", badgeText: `${selectedLangEntry.label} Audio` };
    }

    if (selectedLangEntry.isOriginal && def?.supportsOriginalAudio) {
      return { available: true, matchKind: "original", badgeText: "Original Audio" };
    }

    if (selectedLangEntry.subtitleCount > 0 && def?.supportsMultiSub) {
      return {
        available: true,
        matchKind: "subs",
        badgeText: `${selectedLangEntry.subtitleCount} sub${selectedLangEntry.subtitleCount === 1 ? "" : "s"}`,
      };
    }

    return { available: true, matchKind: "none" };
  };

  const recommendedServers = STREAM_SERVERS.filter((s) => s.category === "recommended");
  const languageServers = STREAM_SERVERS.filter((s) => s.category === "languages");
  const standardServers = STREAM_SERVERS.filter((s) => s.category === "standard");
  const setActiveServer = isMedia ? setMovieServer : setAnimeServer;

  const animeLimit = session.kind === "anime" ? Math.min(session.episodes || 12, 1500) : 0;

  const visibleLanguages = useMemo(() => {
    const list = titleLanguages?.languages || [];
    if (showAllLangs || list.length <= 12) return list;
    const sliced = list.slice(0, 12);
    if (selectedLangEntry && !sliced.some((l) => l.code === selectedLangEntry.code)) {
      return [...sliced, selectedLangEntry];
    }
    return sliced;
  }, [titleLanguages, showAllLangs, selectedLangEntry]);

  const supportingMirrorsForSelected = useMemo(() => {
    if (!selectedLangEntry) return [];
    const results: Array<{
      key: string;
      srvId: ServerId;
      label: string;
      megaMode?: "sub" | "dub";
      support: MirrorSupportStatus;
    }> = [];

    if (!isMedia) {
      for (const mode of ["sub", "dub"] as const) {
        const sup = getMirrorSupport("megaplay", undefined, mode);
        if (sup.available && sup.matchKind !== "none") {
          results.push({
            key: `megaplay-${mode}`,
            srvId: "megaplay",
            label: `MegaPlay (${mode === "sub" ? "Sub" : "Dub"})`,
            megaMode: mode,
            support: sup,
          });
        }
      }
    }

    for (const srv of STREAM_SERVERS) {
      const sup = getMirrorSupport(srv.id, srv);
      if (sup.available && sup.matchKind !== "none") {
        results.push({
          key: srv.id,
          srvId: srv.id,
          label: srv.label,
          support: sup,
        });
      }
    }

    const order = { audio: 0, original: 1, subs: 2, none: 3 };
    results.sort((a, b) => order[a.support.matchKind] - order[b.support.matchKind]);
    return results;
  }, [selectedLangEntry, isMedia, titleLanguages, resolvingIds, tmdbId, resolvedImdb, animeIsMovie]);

  return (
    <section ref={panelRef} className="stv-player-panel" aria-label="Video player">
      <div className="stv-player-head">
        <h2>{title}</h2>
        <button type="button" className="btn tonal" onClick={onClose}>
          <span className="ms">arrow_back</span>
          <span>Back to Catalog</span>
        </button>
      </div>

      <div className="stv-server-box">
        <div className="stv-server-box-head">
          <div className="stv-server-status">
            <span className="ms">dns</span>
            <span className="stv-server-label">Stream Server</span>
            <span className="stv-server-active-pill">{activeServerLabel}</span>
          </div>

          <div className="stv-server-tabs" role="tablist" aria-label="Server categories">
            <button
              type="button"
              role="tab"
              aria-selected={serverTab === "all"}
              className={`filter-chip${serverTab === "all" ? " on" : ""}`}
              onClick={() => setServerTab("all")}
            >
              All ({STREAM_SERVERS.length + (isMedia ? 0 : 2)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={serverTab === "recommended"}
              className={`filter-chip${serverTab === "recommended" ? " on" : ""}`}
              onClick={() => setServerTab("recommended")}
            >
              Recommended ({recommendedServers.length + (isMedia ? 0 : 2)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={serverTab === "languages"}
              className={`filter-chip${serverTab === "languages" ? " on" : ""}`}
              onClick={() => setServerTab("languages")}
            >
              Languages ({languageServers.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={serverTab === "standard"}
              className={`filter-chip${serverTab === "standard" ? " on" : ""}`}
              onClick={() => {
                setServerTab("standard");
                setStandardExpanded(true);
              }}
            >
              Standard ⚠️ ({standardServers.length})
            </button>
          </div>
        </div>

        <div className="stv-lang-panel" aria-label="Available languages and mirror compatibility">
          <div className="stv-lang-head">
            <div className="stv-lang-title-wrap">
              <span className="ms" style={{ fontSize: 18 }}>translate</span>
              <span className="stv-lang-title">Available Languages</span>
              {titleLanguages && titleLanguages.languages.length > 0 && (
                <span className="stv-lang-count">
                  {titleLanguages.languages.length} language{titleLanguages.languages.length === 1 ? "" : "s"}
                  {titleLanguages.subtitleTotal > 0 ? ` · ${titleLanguages.subtitleTotal} subtitle files` : ""}
                </span>
              )}
              {loadingLanguages && <span className="stv-lang-loading">Fetching tracks...</span>}
            </div>

            {titleLanguages && titleLanguages.languages.length > 12 && (
              <button
                type="button"
                className="stv-server-toggle"
                onClick={() => setShowAllLangs((v) => !v)}
              >
                <span>{showAllLangs ? "Show less" : `All ${titleLanguages.languages.length} languages`}</span>
              </button>
            )}
          </div>

          <div className="stv-lang-chips" role="listbox" aria-label="Filter mirrors by language">
            <button
              type="button"
              role="option"
              aria-selected={selectedLang === "all"}
              className={`stv-lang-chip${selectedLang === "all" ? " on" : ""}`}
              onClick={() => setSelectedLang("all")}
            >
              <span>All Languages</span>
            </button>

            {visibleLanguages.map((lang) => {
              const isSelected = selectedLang === lang.code;
              const tags: string[] = [];
              if (lang.isOriginal) tags.push("Original");
              if (lang.dubVoices && lang.dubVoices.length > 0) tags.push(`${lang.dubVoices.length} dub`);
              else if (lang.hasAudioMirror && !lang.isOriginal) tags.push("Mirror Audio");
              if (lang.subtitleCount > 0) tags.push(`${lang.subtitleCount} sub`);

              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`stv-lang-chip${isSelected ? " on" : ""}${lang.hasAudioMirror ? " has-audio" : ""}`}
                  onClick={() => setSelectedLang(isSelected ? "all" : lang.code)}
                  title={
                    lang.dubVoices && lang.dubVoices.length > 0
                      ? `${lang.label} voices: ${lang.dubVoices.slice(0, 6).join(", ")}`
                      : lang.localizedTitle
                        ? `${lang.label}: ${lang.localizedTitle}`
                        : lang.label
                  }
                >
                  <span>{lang.label}</span>
                  {tags.length > 0 && <span className="stv-lang-chip-meta">{tags.join(" · ")}</span>}
                </button>
              );
            })}
          </div>

          {selectedLangEntry && (
            <div className="stv-lang-support-bar">
              <div className="stv-lang-support-summary">
                <strong>{selectedLangEntry.label}</strong>
                {selectedLangEntry.localizedTitle && (
                  <span className="stv-lang-localized">({selectedLangEntry.localizedTitle})</span>
                )}
                <span>·</span>
                <span>
                  {supportingMirrorsForSelected.length > 0
                    ? `${supportingMirrorsForSelected.length} mirror${supportingMirrorsForSelected.length === 1 ? "" : "s"} support this:`
                    : "No verified mirrors match this language directly."}
                </span>
                {selectedLangEntry.dubVoices && selectedLangEntry.dubVoices.length > 0 && (
                  <span className="stv-lang-voices">
                    Voices: {selectedLangEntry.dubVoices.slice(0, 4).join(", ")}
                    {selectedLangEntry.dubVoices.length > 4 ? ` +${selectedLangEntry.dubVoices.length - 4}` : ""}
                  </span>
                )}
              </div>

              {supportingMirrorsForSelected.length > 0 && (
                <div className="stv-lang-mirror-pills">
                  {supportingMirrorsForSelected.map((m) => {
                    const isCurrent =
                      activeServer === m.srvId && (m.srvId !== "megaplay" || animeType === m.megaMode);
                    return (
                      <button
                        key={m.key}
                        type="button"
                        className={`stv-mirror-pill ${m.support.matchKind}${isCurrent ? " active" : ""}`}
                        onClick={() => {
                          if (m.srvId === "megaplay" && m.megaMode) {
                            setAnimeServer("megaplay");
                            onChangeAnimeType(m.megaMode);
                          } else {
                            setActiveServer(m.srvId);
                          }
                        }}
                      >
                        <span>{m.label}</span>
                        {m.support.badgeText && <small>{m.support.badgeText}</small>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="stv-server-sections">
          {(serverTab === "all" || serverTab === "recommended") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <span className="stv-server-section-title">Recommended</span>
                <span className="stv-server-badge good">Fast · Low Ad</span>
              </div>
              <div className="stv-server-grid">
                {!isMedia &&
                  (["sub", "dub"] as const).map((mode) => {
                    const sup = getMirrorSupport("megaplay", undefined, mode);
                    const isCurrent = animeServer === "megaplay" && animeType === mode;
                    const isDimmed = Boolean(selectedLangEntry && sup.matchKind === "none");
                    return (
                      <button
                        key={`megaplay-${mode}`}
                        type="button"
                        className={`stv-srv-btn${isCurrent ? " on" : ""}${isDimmed ? " dimmed" : ""}${sup.matchKind !== "none" ? ` match-${sup.matchKind}` : ""}`}
                        onClick={() => {
                          setAnimeServer("megaplay");
                          onChangeAnimeType(mode);
                        }}
                      >
                        <div className="stv-srv-top">
                          <span className="stv-srv-name">MegaPlay</span>
                          {sup.badgeText && <span className={`stv-srv-tag ${sup.matchKind}`}>{sup.badgeText}</span>}
                        </div>
                        <span className="stv-srv-meta">{mode === "sub" ? "Anime Sub (JP)" : "Anime Dub (EN)"}</span>
                      </button>
                    );
                  })}
                {recommendedServers.map((srv) => {
                  const sup = getMirrorSupport(srv.id, srv);
                  const isDimmed = Boolean(selectedLangEntry && sup.matchKind === "none");
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      disabled={!sup.available}
                      className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${!sup.available ? " unavailable" : ""}${isDimmed ? " dimmed" : ""}${sup.matchKind !== "none" ? ` match-${sup.matchKind}` : ""}`}
                      onClick={() => setActiveServer(srv.id)}
                    >
                      <div className="stv-srv-top">
                        <span className="stv-srv-name">{srv.label}</span>
                        {sup.badgeText && <span className={`stv-srv-tag ${sup.matchKind}`}>{sup.badgeText}</span>}
                      </div>
                      <span className="stv-srv-meta">{sup.unavailableReason || srv.meta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(serverTab === "all" || serverTab === "languages") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <span className="stv-server-section-title">Languages</span>
                <span className="stv-server-badge">International Audio</span>
              </div>
              <div className="stv-server-grid">
                {languageServers.map((srv) => {
                  const sup = getMirrorSupport(srv.id, srv);
                  const isDimmed = Boolean(selectedLangEntry && sup.matchKind === "none");
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      disabled={!sup.available}
                      className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${!sup.available ? " unavailable" : ""}${isDimmed ? " dimmed" : ""}${sup.matchKind !== "none" ? ` match-${sup.matchKind}` : ""}`}
                      onClick={() => setActiveServer(srv.id)}
                    >
                      <div className="stv-srv-top">
                        <span className="stv-srv-name">{srv.label}</span>
                        {sup.badgeText && <span className={`stv-srv-tag ${sup.matchKind}`}>{sup.badgeText}</span>}
                      </div>
                      <span className="stv-srv-meta">{sup.unavailableReason || srv.meta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(serverTab === "all" || serverTab === "standard") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <div className="stv-server-section-left">
                  <span className="stv-server-section-title">Standard Mirrors</span>
                  <span className="stv-server-warn">⚠️ Contains ads</span>
                </div>
                {serverTab === "all" && (
                  <button
                    type="button"
                    className="stv-server-toggle"
                    onClick={() => setStandardExpanded((v) => !v)}
                  >
                    <span>{standardExpanded ? "Collapse" : `Show ${standardServers.length}`}</span>
                    <span className="ms" style={{ fontSize: 16 }}>
                      {standardExpanded ? "expand_less" : "expand_more"}
                    </span>
                  </button>
                )}
              </div>
              {(standardExpanded || serverTab === "standard") && (
                <div className="stv-server-grid">
                  {standardServers.map((srv) => {
                    const sup = getMirrorSupport(srv.id, srv);
                    const isDimmed = Boolean(selectedLangEntry && sup.matchKind === "none");
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        disabled={!sup.available}
                        className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${!sup.available ? " unavailable" : ""}${isDimmed ? " dimmed" : ""}${sup.matchKind !== "none" ? ` match-${sup.matchKind}` : ""}`}
                        onClick={() => setActiveServer(srv.id)}
                      >
                        <div className="stv-srv-top">
                          <span className="stv-srv-name">{srv.label}</span>
                          {sup.badgeText && <span className={`stv-srv-tag ${sup.matchKind}`}>{sup.badgeText}</span>}
                        </div>
                        <span className="stv-srv-meta">{sup.unavailableReason || srv.meta}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="stv-video-frame">
        {!streamUrl ? (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
              padding: 24,
              color: "#fff",
              textAlign: "center",
              fontSize: 14,
            }}
          >
            {resolvingIds
              ? `Resolving stream IDs for ${activeServerLabel}...`
              : `${activeServerLabel} is unavailable for this title. Please select another server above.`}
          </div>
        ) : (
          <iframe
            key={`${activeServer}:${streamUrl}`}
            src={streamUrl}
            title={title}
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy={activeServer === "smashy" ? "no-referrer" : undefined}
          />
        )}
      </div>

      {session.kind === "media" && session.item.type === "series" && (
        <div className="stv-episodes">
          <div className="stv-episodes-top">
            <span>Select Episode</span>
            <span className="stv-episodes-count">Season {season}</span>
          </div>

          <div className="stv-seasons">
            {loadingEpisodes ? (
              <span style={{ fontSize: 12.5, color: "var(--on-surface-variant)" }}>Loading seasons...</span>
            ) : (
              seasons.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`filter-chip${s === season ? " on" : ""}`}
                  onClick={() => setSeason(s)}
                >
                  Season {s}
                </button>
              ))
            )}
          </div>

          <div ref={epListRef} className="stv-ep-list">
            {!loadingEpisodes &&
              episodesForSeason.map((ep) => (
                <button
                  key={`${ep.season}-${ep.number}`}
                  type="button"
                  className={`stv-ep-btn${ep.number === episode ? " active" : ""}`}
                  onClick={() => setEpisode(ep.number)}
                >
                  EP {ep.number}: {ep.name || `Episode ${ep.number}`}
                </button>
              ))}
          </div>
        </div>
      )}

      {session.kind === "anime" && (
        <div className="stv-episodes">
          <div className="stv-episodes-top">
            <span>Select Episode</span>
            <span className="stv-episodes-count">{session.episodes || 12} Episodes</span>
          </div>

          <div ref={epListRef} className="stv-ep-list">
            {Array.from({ length: animeLimit }, (_, idx) => idx + 1).map((epNum) => (
              <button
                key={epNum}
                type="button"
                className={`stv-ep-btn${epNum === animeEp ? " active" : ""}`}
                onClick={() => setAnimeEp(epNum)}
              >
                EP {epNum}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
