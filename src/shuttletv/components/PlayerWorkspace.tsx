import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { LucidWords } from "../../app/lucidMotion";
import { prefersReducedMotion } from "../../app/ui";
import { fetchAnimeTmdbMapping, fetchMediaTitleSupport, fetchSeriesMeta, fetchTmdbId } from "../catalog";
import type { EpisodeVideo, MediaItem, MediaTitleSupport } from "../types";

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
  | "cinesrc"
  | "best"
  | "vidlux"
  | "russian"
  | "french"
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
  | "vidstorm"
  | "vembed"
  | "vidsrcmov"
  | "smashy";

type ServerCategory = "recommended" | "dubbed" | "standard";
type CategoryFilter = "all" | ServerCategory;

interface ServerDef {
  id: ServerId;
  label: string;
  meta: string;
  category: ServerCategory;
  hasAds?: boolean;
  supportsOriginalAudio?: boolean;
  supportsMultiSub?: boolean;
  dedicatedLangs?: string[];
}

const STREAM_SERVERS: ServerDef[] = [
  { id: "cinesrc", label: "CineSrc", meta: "Standard · Multi-Sub", category: "recommended", supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "best", label: "Best Server", meta: "Auto HD · Multi-Sub", category: "recommended", supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidlux", label: "VidLux", meta: "Fast · Multi-Sub", category: "recommended", supportsOriginalAudio: true, supportsMultiSub: true },

  { id: "russian", label: "Russian", meta: "RU Dub / Audio", category: "dubbed", dedicatedLangs: ["ru"] },
  { id: "french", label: "French", meta: "VF / VOSTFR", category: "dubbed", dedicatedLangs: ["fr"] },
  { id: "spanish", label: "Spanish", meta: "ES / LAT · Ads", category: "dubbed", hasAds: true, dedicatedLangs: ["es"] },
  { id: "portugues", label: "Portugues", meta: "PT-BR · Ads", category: "dubbed", hasAds: true, dedicatedLangs: ["pt"] },

  { id: "2embed", label: "2embed.cc", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "autoembed", label: "Autoembed", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidzee", label: "Vidzee", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidlink", label: "VidLink", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "111movies", label: "111Movies", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "vidfast", label: "Vidfast", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "nontongo", label: "Nontongo", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
  { id: "peachify", label: "Peachify", meta: "Multi-Sub", category: "standard", hasAds: true, supportsOriginalAudio: true, supportsMultiSub: true },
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
  const [movieServer, setMovieServer] = useState<ServerId>("cinesrc");
  const [animeServer, setAnimeServer] = useState<ServerId>("megaplay");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [showStandard, setShowStandard] = useState(true);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [seriesVideos, setSeriesVideos] = useState<EpisodeVideo[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  const [tmdbId, setTmdbId] = useState<number | null>(null);
  const [animeImdbId, setAnimeImdbId] = useState<string | null>(null);
  const [animeIsMovie, setAnimeIsMovie] = useState(false);
  const [resolvingIds, setResolvingIds] = useState(false);

  const [titleSupport, setTitleSupport] = useState<MediaTitleSupport | null>(null);
  const [loadingSupport, setLoadingSupport] = useState(false);
  const [selectedLang, setSelectedLang] = useState("all");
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
    setTitleSupport(null);
  }, [session]);

  const isMedia = session.kind === "media";
  const mediaImdb = isMedia && /^tt\d+/i.test(session.item.id) ? session.item.id : null;
  const resolvedImdb = isMedia ? mediaImdb : animeImdbId;
  const activeSeason = isMedia ? season : 1;
  const activeEpisode = isMedia ? episode : animeEp;
  const supportKind = isMedia ? session.item.type : "anime";

  useEffect(() => {
    if (resolvingIds) return;
    let alive = true;
    setLoadingSupport(true);
    fetchMediaTitleSupport({
      kind: supportKind,
      imdbId: resolvedImdb,
      tmdbId,
      animeId: isMedia ? undefined : session.id,
      season: activeSeason,
      episode: activeEpisode,
      isMovie: isMedia ? supportKind === "movie" : animeIsMovie,
    })
      .then((res) => {
        if (!alive) return;
        setTitleSupport(res);
        setLoadingSupport(false);
      })
      .catch(() => {
        if (alive) setLoadingSupport(false);
      });
    return () => {
      alive = false;
    };
  }, [resolvingIds, supportKind, resolvedImdb, tmdbId, isMedia, session, activeSeason, activeEpisode, animeIsMovie]);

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

  const activeServer = isMedia ? movieServer : animeServer;
  const activeServerLabel =
    activeServer === "megaplay"
      ? `MegaPlay (${animeType === "sub" ? "Sub" : "Dub"})`
      : STREAM_SERVERS.find((s) => s.id === activeServer)?.label || activeServer;

  const title = isMedia
    ? session.item.type === "series"
      ? `${session.item.name} (S${season}:E${episode})`
      : session.item.name
    : session.title;

  const streamParams = {
    isTv: isMedia ? session.item.type === "series" : !animeIsMovie,
    tmdbId,
    imdbId: resolvedImdb,
    rawId: isMedia ? session.item.id : String(session.id),
    season: activeSeason,
    episode: activeEpisode,
    animeId: isMedia ? undefined : session.id,
    animeEp: isMedia ? undefined : animeEp,
    animeType,
  };

  const rawStreamUrl = buildServerUrl(activeServer, streamParams);
  const streamUrl =
    activeServer === "russian" && titleSupport?.russianProbe.checked && !titleSupport.russianProbe.available
      ? ""
      : rawStreamUrl;

  const vidrockDownloadId = tmdbId ? encodeURIComponent(tmdbId) : resolvedImdb ? encodeURIComponent(resolvedImdb) : "";
  const vidrockDownloadUrl = vidrockDownloadId
    ? streamParams.isTv
      ? `https://vidvault.to/tv/${vidrockDownloadId}/${encodeURIComponent(activeSeason)}/${encodeURIComponent(activeEpisode)}`
      : `https://vidvault.to/movie/${vidrockDownloadId}`
    : "";

  const activeLangObj = useMemo(() => {
    if (selectedLang === "all" || !titleSupport) return null;
    return titleSupport.languages.find((l) => l.code === selectedLang) || null;
  }, [selectedLang, titleSupport]);

  const evaluateServer = (
    serverId: ServerId,
    def?: ServerDef,
    megaType?: "sub" | "dub",
  ): { available: boolean; matchKind: "none" | "audio" | "original" | "subs"; badgeText?: string; unavailableReason?: string } => {
    if (!buildServerUrl(serverId, { ...streamParams, animeType: megaType || animeType })) {
      return {
        available: false,
        matchKind: "none",
        unavailableReason: resolvingIds ? "Checking ID..." : "No ID match",
      };
    }

    if (serverId === "russian" && titleSupport?.russianProbe.checked && !titleSupport.russianProbe.available) {
      return { available: false, matchKind: "none", unavailableReason: "Not in RU mirror" };
    }

    if (!activeLangObj) {
      if (
        serverId === "russian" &&
        titleSupport?.russianProbe.checked &&
        titleSupport.russianProbe.available &&
        titleSupport.russianProbe.voices.length > 0
      ) {
        return {
          available: true,
          matchKind: "none",
          badgeText: `${titleSupport.russianProbe.voices.length} RU tracks`,
        };
      }
      return { available: true, matchKind: "none" };
    }

    const base = activeLangObj.baseCode;
    if (serverId === "megaplay") {
      if (megaType === "dub" && base === "en") {
        return { available: true, matchKind: "audio", badgeText: "EN Dub" };
      }
      if (megaType === "sub") {
        if (activeLangObj.isOriginal) {
          return { available: true, matchKind: "original", badgeText: "Original Audio" };
        }
        if (base === "en") {
          return { available: true, matchKind: "subs", badgeText: "EN Subs" };
        }
      }
      return { available: true, matchKind: "none" };
    }

    if (def?.dedicatedLangs?.includes(base)) {
      if (base === "ru" && activeLangObj.dubVoices && activeLangObj.dubVoices.length > 0) {
        return { available: true, matchKind: "audio", badgeText: `${activeLangObj.dubVoices.length} RU Voices` };
      }
      return { available: true, matchKind: "audio", badgeText: `${activeLangObj.label} Audio` };
    }

    if (activeLangObj.isOriginal && def?.supportsOriginalAudio) {
      return { available: true, matchKind: "original", badgeText: "Original Audio" };
    }

    if (activeLangObj.subtitleCount > 0 && def?.supportsMultiSub) {
      return {
        available: true,
        matchKind: "subs",
        badgeText: `${activeLangObj.subtitleCount} sub${activeLangObj.subtitleCount === 1 ? "" : "s"}`,
      };
    }

    return { available: true, matchKind: "none" };
  };

  const recommendedServers = STREAM_SERVERS.filter((s) => s.category === "recommended");
  const dubbedServers = STREAM_SERVERS.filter((s) => s.category === "dubbed");
  const standardServers = STREAM_SERVERS.filter((s) => s.category === "standard");
  const setActiveServer = isMedia ? setMovieServer : setAnimeServer;

  const animeLimit = session.kind === "anime" ? Math.min(session.episodes || 12, 1500) : 0;

  const visibleLangs = useMemo(() => {
    const langs = titleSupport?.languages || [];
    if (showAllLangs || langs.length <= 12) return langs;
    const sliced = langs.slice(0, 12);
    if (activeLangObj && !sliced.some((l) => l.code === activeLangObj.code)) {
      return [...sliced, activeLangObj];
    }
    return sliced;
  }, [titleSupport, showAllLangs, activeLangObj]);

  const matchingMirrorsCount = useMemo(() => {
    if (!activeLangObj) return 0;
    let count = 0;
    if (!isMedia) {
      for (const mode of ["sub", "dub"] as const) {
        const res = evaluateServer("megaplay", undefined, mode);
        if (res.available && res.matchKind !== "none") count++;
      }
    }
    for (const def of STREAM_SERVERS) {
      const res = evaluateServer(def.id, def);
      if (res.available && res.matchKind !== "none") count++;
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLangObj, isMedia, titleSupport, resolvingIds, tmdbId, resolvedImdb, animeIsMovie]);

  return (
    <section ref={panelRef} className="stv-player-panel" aria-label="Video player">
      <div className="stv-player-head">
        <h2 key={title}>
          <LucidWords text={title} swap />
        </h2>
        <div className="stv-player-head-actions">
          {vidrockDownloadUrl && (
            <a
              href={vidrockDownloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn filled stv-download-btn"
              title="Download via VidRock"
            >
              <span className="ms">download</span>
              <span>{streamParams.isTv ? "Download Episode" : "Download Movie"}</span>
            </a>
          )}
          <button type="button" className="btn tonal" onClick={onClose}>
            <span className="ms">arrow_back</span>
            <span>Back to Catalog</span>
          </button>
        </div>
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
              aria-selected={categoryFilter === "all"}
              className={`filter-chip${categoryFilter === "all" ? " on" : ""}`}
              onClick={() => setCategoryFilter("all")}
            >
              All ({STREAM_SERVERS.length + (isMedia ? 0 : 2)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === "recommended"}
              className={`filter-chip${categoryFilter === "recommended" ? " on" : ""}`}
              onClick={() => setCategoryFilter("recommended")}
            >
              Recommended ({recommendedServers.length + (isMedia ? 0 : 2)})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === "dubbed"}
              className={`filter-chip${categoryFilter === "dubbed" ? " on" : ""}`}
              onClick={() => setCategoryFilter("dubbed")}
            >
              Dubbed ({dubbedServers.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === "standard"}
              className={`filter-chip${categoryFilter === "standard" ? " on" : ""}`}
              onClick={() => {
                setCategoryFilter("standard");
                setShowStandard(true);
              }}
            >
              Standard ({standardServers.length})
            </button>
          </div>
        </div>

        <div className="stv-lang-panel" aria-label="Filter mirrors by language">
          <div className="stv-lang-head">
            <div className="stv-lang-title-wrap">
              <span className="ms" style={{ fontSize: 17 }}>
                translate
              </span>
              <span className="stv-lang-title">Filter by Language</span>
              {titleSupport && titleSupport.languages.length > 0 && (
                <span className="stv-lang-meta-inline">
                  {titleSupport.languages.length} available
                  {titleSupport.subtitleTotal > 0 ? ` · ${titleSupport.subtitleTotal} subtitle tracks` : ""}
                </span>
              )}
              {loadingSupport && <span className="stv-lang-loading">Checking tracks...</span>}
            </div>
            {titleSupport && titleSupport.languages.length > 12 && (
              <button
                type="button"
                className="stv-server-toggle"
                onClick={() => setShowAllLangs((v) => !v)}
              >
                <span>{showAllLangs ? "Show fewer" : `Show all ${titleSupport.languages.length}`}</span>
              </button>
            )}
          </div>

          <div className="stv-lang-chips">
            <button
              type="button"
              aria-pressed={selectedLang === "all"}
              className={`stv-lang-chip${selectedLang === "all" ? " on" : ""}`}
              onClick={() => setSelectedLang("all")}
            >
              <span>All</span>
            </button>
            {visibleLangs.map((lang) => {
              const selected = selectedLang === lang.code;
              const tags: string[] = [];
              if (lang.isOriginal) tags.push("Original");
              if (lang.dubVoices && lang.dubVoices.length > 0) tags.push(`${lang.dubVoices.length} dub`);
              else if (lang.hasAudioMirror && !lang.isOriginal) tags.push("Dub");
              if (lang.subtitleCount > 0) tags.push(`${lang.subtitleCount} sub`);

              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={selected}
                  className={`stv-lang-chip${selected ? " on" : ""}${lang.hasAudioMirror ? " has-audio" : ""}`}
                  onClick={() => {
                    const next = selected ? "all" : lang.code;
                    setSelectedLang(next);
                    if (next !== "all") {
                      setCategoryFilter("all");
                      setShowStandard(true);
                    }
                  }}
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

          {activeLangObj && (
            <div className="stv-lang-support-summary">
              <strong>{activeLangObj.label}</strong>
              {activeLangObj.localizedTitle && (
                <span className="stv-lang-localized">({activeLangObj.localizedTitle})</span>
              )}
              <span>·</span>
              <span>
                {matchingMirrorsCount > 0
                  ? `${matchingMirrorsCount} matching mirror${matchingMirrorsCount === 1 ? "" : "s"} highlighted below`
                  : "No verified mirrors match this language directly"}
              </span>
              {activeLangObj.dubVoices && activeLangObj.dubVoices.length > 0 && (
                <span className="stv-lang-voices">
                  · Voices: {activeLangObj.dubVoices.slice(0, 4).join(", ")}
                  {activeLangObj.dubVoices.length > 4 ? ` +${activeLangObj.dubVoices.length - 4}` : ""}
                </span>
              )}
              <button type="button" className="stv-lang-clear" onClick={() => setSelectedLang("all")}>
                Reset
              </button>
            </div>
          )}
        </div>

        <div className="stv-server-sections">
          {(categoryFilter === "all" || categoryFilter === "recommended") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <span className="stv-server-section-title">Recommended</span>
                <span className="stv-server-badge good">Fast · Low Ad</span>
              </div>
              <div className="stv-server-grid">
                {!isMedia &&
                  (["sub", "dub"] as const).map((mode) => {
                    const ev = evaluateServer("megaplay", undefined, mode);
                    const isOn = animeServer === "megaplay" && animeType === mode;
                    const dimmed = Boolean(activeLangObj && ev.matchKind === "none");
                    return (
                      <button
                        key={`megaplay-${mode}`}
                        type="button"
                        className={`stv-srv-btn${isOn ? " on" : ""}${dimmed ? " dimmed" : ""}${
                          ev.matchKind === "none" ? "" : ` match-${ev.matchKind}`
                        }`}
                        onClick={() => {
                          setAnimeServer("megaplay");
                          onChangeAnimeType(mode);
                        }}
                      >
                        <div className="stv-srv-top">
                          <span className="stv-srv-name">MegaPlay</span>
                          {ev.badgeText && <span className={`stv-srv-tag ${ev.matchKind}`}>{ev.badgeText}</span>}
                        </div>
                        <span className="stv-srv-meta">{mode === "sub" ? "Anime Sub (JP)" : "Anime Dub (EN)"}</span>
                      </button>
                    );
                  })}

                {recommendedServers.map((srv) => {
                  const ev = evaluateServer(srv.id, srv);
                  const dimmed = Boolean(activeLangObj && ev.matchKind === "none");
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      disabled={!ev.available}
                      className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${
                        ev.available ? "" : " unavailable"
                      }${dimmed ? " dimmed" : ""}${ev.matchKind === "none" ? "" : ` match-${ev.matchKind}`}`}
                      onClick={() => setActiveServer(srv.id)}
                    >
                      <div className="stv-srv-top">
                        <span className="stv-srv-name">{srv.label}</span>
                        {ev.badgeText && <span className={`stv-srv-tag ${ev.matchKind}`}>{ev.badgeText}</span>}
                      </div>
                      <span className="stv-srv-meta">{ev.unavailableReason || srv.meta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(categoryFilter === "all" || categoryFilter === "dubbed") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <span className="stv-server-section-title">Dubbed Mirrors</span>
                <span className="stv-server-badge">Regional Audio</span>
              </div>
              <div className="stv-server-grid">
                {dubbedServers.map((srv) => {
                  const ev = evaluateServer(srv.id, srv);
                  const dimmed = Boolean(activeLangObj && ev.matchKind === "none");
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      disabled={!ev.available}
                      className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${
                        ev.available ? "" : " unavailable"
                      }${dimmed ? " dimmed" : ""}${ev.matchKind === "none" ? "" : ` match-${ev.matchKind}`}`}
                      onClick={() => setActiveServer(srv.id)}
                    >
                      <div className="stv-srv-top">
                        <span className="stv-srv-name">{srv.label}</span>
                        {ev.badgeText && <span className={`stv-srv-tag ${ev.matchKind}`}>{ev.badgeText}</span>}
                      </div>
                      <span className="stv-srv-meta">{ev.unavailableReason || srv.meta}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(categoryFilter === "all" || categoryFilter === "standard") && (
            <div className="stv-server-section">
              <div className="stv-server-section-head">
                <div className="stv-server-section-left">
                  <span className="stv-server-section-title">Standard Mirrors</span>
                  <span className="stv-server-warn">Includes ads</span>
                </div>
                {categoryFilter === "all" && (
                  <button
                    type="button"
                    className="stv-server-toggle"
                    onClick={() => setShowStandard((v) => !v)}
                  >
                    <span>{showStandard ? "Collapse" : `Show ${standardServers.length}`}</span>
                    <span className="ms" style={{ fontSize: 16 }}>
                      {showStandard ? "expand_less" : "expand_more"}
                    </span>
                  </button>
                )}
              </div>

              {(showStandard || categoryFilter === "standard") && (
                <div className="stv-server-grid">
                  {standardServers.map((srv) => {
                    const ev = evaluateServer(srv.id, srv);
                    const dimmed = Boolean(activeLangObj && ev.matchKind === "none");
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        disabled={!ev.available}
                        className={`stv-srv-btn${activeServer === srv.id ? " on" : ""}${
                          ev.available ? "" : " unavailable"
                        }${dimmed ? " dimmed" : ""}${ev.matchKind === "none" ? "" : ` match-${ev.matchKind}`}`}
                        onClick={() => setActiveServer(srv.id)}
                      >
                        <div className="stv-srv-top">
                          <span className="stv-srv-name">{srv.label}</span>
                          {ev.badgeText && <span className={`stv-srv-tag ${ev.matchKind}`}>{ev.badgeText}</span>}
                        </div>
                        <span className="stv-srv-meta">{ev.unavailableReason || srv.meta}</span>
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
