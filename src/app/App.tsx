import { hexFromArgb, sourceColorFromImage } from "@material/material-color-utilities";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { palette, type SchemeName, type ShapeName } from "../render";
import {
  fetchCatalogData,
  formatMovieItem,
  MOVIE_FALLBACKS,
  searchCatalog,
  TV_RECOMMENDATION_FALLBACKS,
} from "../shuttletv/catalog";
import { CatalogBrowser } from "../shuttletv/components/CatalogBrowser";
import { HeroBillboard } from "../shuttletv/components/HeroBillboard";
import { LandscapeShowCard, PosterCard, PosterShelf } from "../shuttletv/components/MediaCard";
import { PlayerWorkspace, type PlayerSession } from "../shuttletv/components/PlayerWorkspace";
import { StreamingNetworkShelf } from "../shuttletv/components/StreamingNetworkShelf";
import { buildLiquidGlassDisplacementMap, supportsSvgBackdropFilter } from "../shuttletv/liquidGlass";
import type { AnimeItem, HeroSpotlight, MediaItem, NavView, WatchlistItem } from "../shuttletv/types";
import { CommunityChat } from "../chat/CommunityChat";
import { DICTS, type Dict } from "./i18n";
import { LegalDocumentView, MornyeFooter } from "./MornyeViews";
import { SEO_COLLECTIONS, SEO_COLLECTION_MAP } from "./seoRoutes";
import { Button, Glyph, IconButton, Morph, prefersReducedMotion, Section, useCycle } from "./ui";

gsap.registerPlugin(ScrollTrigger);

const SEEDS = ["#FF5CA8", "#B36CFF", "#5C7CFF", "#2BB3C0", "#3DAA6B", "#C9A800", "#FF8A3D", "#E5484D"];

type Theme = "system" | "light" | "dark";
const CYCLE: ShapeName[] = ["cookie", "clover", "sunny", "flower", "gem", "soft", "cookie12"];
const TV_GENRES = ["All", "Drama", "Sci-Fi", "Crime", "Action", "Comedy"] as const;
const WATCHLIST_KEY = "shuttletv_watchlist_v1";

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

function useDark(theme: Theme) {
  const [sys, setSys] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => {
    const m = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSys(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return theme === "system" ? sys : theme === "dark";
}

function useWide() {
  const [wide, setWide] = useState(() => innerWidth >= 1100);
  useEffect(() => {
    const on = () => setWide(innerWidth >= 1100);
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  return wide;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

const VIEW_PATHS: Record<NavView, string> = {
  all: "/",
  movie: "/movies",
  series: "/series",
  anime: "/anime",
  search: "/search",
  list: "/list",
  chat: "/community-chat",
  dmca: "/dmca",
  terms: "/terms",
  privacy: "/privacy",
};

const QUICK_SEARCH_TERMS = ["Dune", "Breaking Bad", "Interstellar", "Attack on Titan", "Malayalam", "One Piece"];

function parseLocationRoute(): { view: NavView; query: string; routePath: string } {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q")?.trim() || "";

  const seoCollection = SEO_COLLECTION_MAP[path];
  if (seoCollection) {
    return { view: seoCollection.view, query: "", routePath: seoCollection.path };
  }

  if (path === "/movies") return { view: "movie", query: "", routePath: "/movies" };
  if (path === "/series") return { view: "series", query: "", routePath: "/series" };
  if (path === "/anime") return { view: "anime", query: "", routePath: "/anime" };
  if (path === "/community-chat" || path === "/chat") return { view: "chat", query: "", routePath: "/community-chat" };
  if (path === "/watchlist" || path === "/list") return { view: "list", query: "", routePath: "/list" };
  if (path === "/dmca") return { view: "dmca", query: "", routePath: "/dmca" };
  if (path === "/terms") return { view: "terms", query: "", routePath: "/terms" };
  if (path === "/privacy") return { view: "privacy", query: "", routePath: "/privacy" };
  if (path === "/search") return { view: "search", query: q, routePath: "/search" };
  if (q) return { view: "search", query: q, routePath: "/search" };
  return { view: "all", query: "", routePath: "/" };
}

function dedupeById<T extends { id: string | number }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const key = String(item.id);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export default function App() {
  const t: Dict = DICTS.en;

  // Material 3 Expressive Theme State
  const [seed, setSeed] = useState<string>(() => read<string>("ep:seed", "#FF5CA8"));
  const [scheme, setScheme] = useState<SchemeName>(() => {
    const saved = read<string>("ep:scheme", "monochrome");
    return Object.prototype.hasOwnProperty.call(t.schemes, saved) ? (saved as SchemeName) : "monochrome";
  });
  const [theme, setTheme] = useState<Theme>(() => read<Theme>("ep:theme", "system"));
  const dark = useDark(theme);
  const wide = useWide();
  const [styleOpen, setStyleOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [atHeroTop, setAtHeroTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtHeroTop(window.scrollY < 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Movies, Series & Anime Catalog State (synced with URL path)
  const [initialRoute] = useState(() => parseLocationRoute());
  const [currentView, setCurrentView] = useState<NavView>(initialRoute.view);
  const [routePath, setRoutePath] = useState<string>(initialRoute.routePath);
  const [searchInput, setSearchInput] = useState(initialRoute.query);
  const [activeSearchQuery, setActiveSearchQuery] = useState(initialRoute.query);
  const [searching, setSearching] = useState(Boolean(initialRoute.query));
  const [searchMovieTv, setSearchMovieTv] = useState<MediaItem[]>([]);
  const [searchAnime, setSearchAnime] = useState<AnimeItem[]>([]);

  const [movies, setMovies] = useState<MediaItem[]>(() => MOVIE_FALLBACKS.map((m) => formatMovieItem(m, "movie")));
  const [topRatedMovies, setTopRatedMovies] = useState<MediaItem[]>(() =>
    MOVIE_FALLBACKS.map((m) => formatMovieItem(m, "movie")).reverse(),
  );
  const [series, setSeries] = useState<MediaItem[]>(() =>
    TV_RECOMMENDATION_FALLBACKS.map((s) => formatMovieItem(s, "series")),
  );
  const [topRatedSeries, setTopRatedSeries] = useState<MediaItem[]>(() =>
    TV_RECOMMENDATION_FALLBACKS.map((s) => formatMovieItem(s, "series")).reverse(),
  );
  const [anime, setAnime] = useState<AnimeItem[]>([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);

  const [tvGenreFilter, setTvGenreFilter] = useState<string>("All");
  const [animeType, setAnimeType] = useState<"sub" | "dub">("sub");
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [playerSession, setPlayerSession] = useState<PlayerSession | null>(null);

  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => read<WatchlistItem[]>(WATCHLIST_KEY, []));
  const searchPageInputRef = useRef<HTMLInputElement>(null);

  // GSAP refs
  const navPillRef = useRef<HTMLDivElement>(null);
  const navBgRef = useRef<HTMLSpanElement>(null);
  const feImageRef = useRef<SVGFEImageElement>(null);
  const hasSvgBackdrop = useMemo(() => supportsSvgBackdropFilter(), []);
  const initialGlassMapUrl = useMemo(() => buildLiquidGlassDisplacementMap(76, 50), []);
  const navItemRefs = useRef<Partial<Record<NavView, HTMLElement | null>>>({});
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => write("ep:seed", seed), [seed]);
  useEffect(() => write("ep:scheme", scheme), [scheme]);
  useEffect(() => write("ep:theme", theme), [theme]);
  useEffect(() => write(WATCHLIST_KEY, watchlist), [watchlist]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // GSAP toast entrance
  useEffect(() => {
    if (!toast || !toastRef.current || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      toastRef.current,
      { y: 64, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" },
    );
    return () => {
      tween.kill();
    };
  }, [toast]);

  const p = useMemo(() => palette(seed, scheme, dark), [seed, scheme, dark]);
  useEffect(() => {
    const root = document.documentElement;
    for (const [k, v] of Object.entries(p)) root.style.setProperty(`--${kebab(k)}`, v);
    root.style.colorScheme = dark ? "dark" : "light";
    root.dataset.theme = dark ? "dark" : "light";
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", p.surface || seed);
  }, [p, dark, seed]);

  // Dynamic SEO metadata, canonical URL & BreadcrumbList structured data
  useEffect(() => {
    const activeCollection = !playerSession ? SEO_COLLECTION_MAP[routePath] : undefined;
    let pageTitle = "CouchLoop – Best Free Movies Website 2026, Series & Anime";
    let pageDesc =
      "Stream free movies in English, free anime in Malayalam and global languages, and HD TV series on CouchLoop—the best free movies website 2026.";
    let pageKeywords =
      "best free movies website 2026, free movies in English, free anime Malayalam, Malayalam anime sub dub, free TV series online, watch free movies HD, CouchLoop";
    let breadcrumbLabel = "Home";
    const resolvedPath = activeCollection ? activeCollection.path : VIEW_PATHS[currentView];

    if (playerSession) {
      const playingTitle = playerSession.kind === "media" ? playerSession.item.name : playerSession.title;
      pageTitle = `${playingTitle} – Watch Free HD on CouchLoop`;
      pageDesc = `Stream ${playingTitle} in HD with instant episode, language, and server switching on CouchLoop.`;
      breadcrumbLabel = playingTitle;
    } else if (activeCollection) {
      pageTitle = activeCollection.title;
      pageDesc = activeCollection.description;
      pageKeywords = activeCollection.keywords;
      breadcrumbLabel = activeCollection.heading;
    } else if (currentView === "search") {
      pageTitle = activeSearchQuery
        ? `Search: ${activeSearchQuery} – CouchLoop`
        : "Search Free Movies, Series & Anime | CouchLoop";
      pageDesc = activeSearchQuery
        ? `Browse free movies, TV series, and anime matching "${activeSearchQuery}" on CouchLoop.`
        : "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.";
      breadcrumbLabel = activeSearchQuery ? `Search: ${activeSearchQuery}` : "Search";
    } else if (currentView === "movie") {
      pageTitle = "Free Movies in English & HD Films 2026 | CouchLoop";
      pageDesc = "Explore trending and top-rated free movies in English and global languages on CouchLoop.";
      breadcrumbLabel = "Movies";
    } else if (currentView === "series") {
      pageTitle = "Free TV Series Online – Popular Shows HD | CouchLoop";
      pageDesc = "Watch free TV series online across drama, sci-fi, crime, action, and comedy on CouchLoop.";
      breadcrumbLabel = "TV Series";
    } else if (currentView === "anime") {
      pageTitle = "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop";
      pageDesc = "Stream popular subtitled and dubbed anime including Malayalam, English, and Japanese audio on CouchLoop.";
      breadcrumbLabel = "Anime";
    } else if (currentView === "list") {
      pageTitle = "My Watchlist – Saved Movies & Anime | CouchLoop";
      pageDesc = "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.";
      breadcrumbLabel = "Watchlist";
    } else if (currentView === "chat") {
      pageTitle = "Community Chat – Live Rooms & Profiles | CouchLoop";
      pageDesc = "Join real-time community channels, reply to threads, and connect with members on CouchLoop.";
      breadcrumbLabel = "Community Chat";
    } else if (currentView === "dmca") {
      pageTitle = "DMCA / Copyright Removal | CouchLoop";
      pageDesc = "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.";
      breadcrumbLabel = "DMCA";
    } else if (currentView === "terms") {
      pageTitle = "Terms of Service | CouchLoop";
      pageDesc = "Review the Terms of Service governing use of CouchLoop.";
      breadcrumbLabel = "Terms of Service";
    } else if (currentView === "privacy") {
      pageTitle = "Privacy Policy | CouchLoop";
      pageDesc = "Learn how CouchLoop handles local preferences, community chat data, and external links.";
      breadcrumbLabel = "Privacy Policy";
    }

    document.title = pageTitle;

    const siteOrigin = "https://couchloop.co.uk";
    const canonicalUrl = `${siteOrigin}${resolvedPath}`;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const setMeta = (attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    setMeta("name", "description", pageDesc);
    setMeta("name", "keywords", pageKeywords);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", pageDesc);
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", pageDesc);

    const breadcrumbItems =
      resolvedPath === "/"
        ? [{ "@type": "ListItem", position: 1, name: "Home", item: `${siteOrigin}/` }]
        : [
            { "@type": "ListItem", position: 1, name: "Home", item: `${siteOrigin}/` },
            { "@type": "ListItem", position: 2, name: breadcrumbLabel, item: canonicalUrl },
          ];
    let ldScript = document.getElementById("couchloop-breadcrumb-ld") as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement("script");
      ldScript.id = "couchloop-breadcrumb-ld";
      ldScript.type = "application/ld+json";
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbItems,
    });
  }, [currentView, routePath, activeSearchQuery, playerSession]);

  useEffect(() => {
    let alive = true;
    fetchCatalogData().then((data) => {
      if (!alive) return;
      setMovies(data.movies);
      setTopRatedMovies(data.topRatedMovies);
      setSeries(data.series);
      setTopRatedSeries(data.topRatedSeries);
      setAnime(data.anime);
      setCatalogLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // GSAP sliding navbar active pill indicator
  const showActiveNav =
    !playerSession && ["all", "movie", "series", "anime", "list", "chat"].includes(currentView);
  useEffect(() => {
    const bg = navBgRef.current;
    if (!bg) return;
    const btn = showActiveNav ? navItemRefs.current[currentView] : null;
    if (!btn) {
      gsap.to(bg, { opacity: 0, duration: 0.2, ease: "power2.out" });
      return;
    }
    const x = btn.offsetLeft - 6;
    const width = btn.offsetWidth;
    const height = btn.offsetHeight;
    if (hasSvgBackdrop && feImageRef.current) {
      const mapUrl = buildLiquidGlassDisplacementMap(width, height);
      if (mapUrl) {
        feImageRef.current.setAttribute("href", mapUrl);
      }
    }
    const navEl = navPillRef.current;
    if (navEl && navEl.scrollWidth > navEl.clientWidth) {
      const targetLeft = Math.max(0, btn.offsetLeft - (navEl.clientWidth - btn.offsetWidth) / 2);
      navEl.scrollTo({ left: targetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
    if (prefersReducedMotion()) {
      gsap.set(bg, { x, width, opacity: 1, scaleX: 1, scaleY: 1 });
    } else {
      gsap.to(bg, {
        x,
        width,
        opacity: 1,
        duration: 0.44,
        ease: "back.out(1.45)",
      });
      gsap.fromTo(
        bg,
        { scaleX: 1.08, scaleY: 0.92 },
        { scaleX: 1, scaleY: 1, duration: 0.52, ease: "elastic.out(1, 0.55)" },
      );
    }
  }, [currentView, showActiveNav, watchlist.length, wide, hasSvgBackdrop]);

  // GSAP ScrollTrigger & kinetic text animations for domain pill, headings, and shelves
  useEffect(() => {
    if (!contentWrapRef.current || playerSession || currentView === "chat" || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const domainPill = contentWrapRef.current!.querySelector(".stv-domain-pill");
      if (domainPill) {
        gsap.fromTo(
          domainPill,
          { y: 18, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: "power3.out", clearProps: "transform" },
        );
        gsap.fromTo(
          domainPill.querySelectorAll(".stv-domain-title, .stv-domain-links"),
          { y: 10, opacity: 0, filter: "blur(4px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.48,
            stagger: 0.08,
            delay: 0.1,
            ease: "power3.out",
            clearProps: "transform,filter",
          },
        );
      }

      const collectionIntro = contentWrapRef.current!.querySelector(".stv-collection-intro");
      if (collectionIntro) {
        gsap.fromTo(
          collectionIntro.querySelectorAll("h1, p, .stv-collection-links"),
          { y: 18, opacity: 0, filter: "blur(5px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.52,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,filter",
          },
        );
      }

      const shelves = gsap.utils.toArray<HTMLElement>(".stv-shelf", contentWrapRef.current!);
      shelves.forEach((shelf, idx) => {
        const headingParts = shelf.querySelectorAll(".stv-shelf-head h2, .stv-shelf-head .stv-shelf-link");
        const cards = shelf.querySelectorAll(".stv-card, .stv-landscape-card");
        if (idx === 0) {
          if (headingParts.length > 0) {
            gsap.fromTo(
              headingParts,
              { y: 18, opacity: 0, filter: "blur(5px)" },
              {
                y: 0,
                opacity: 1,
                filter: "blur(0px)",
                duration: 0.5,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform,filter",
              },
            );
          }
          if (cards.length > 0) {
            gsap.fromTo(
              cards,
              { y: 20, opacity: 0, scale: 0.96 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.48,
                stagger: 0.03,
                ease: "power3.out",
                clearProps: "transform",
              },
            );
          }
        } else {
          if (headingParts.length > 0) {
            gsap.fromTo(
              headingParts,
              { y: 20, opacity: 0, filter: "blur(5px)" },
              {
                y: 0,
                opacity: 1,
                filter: "blur(0px)",
                duration: 0.52,
                stagger: 0.06,
                ease: "power3.out",
                clearProps: "transform,filter",
                scrollTrigger: {
                  trigger: shelf,
                  start: "top 90%",
                  once: true,
                },
              },
            );
          }
          gsap.fromTo(
            shelf,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.52,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: {
                trigger: shelf,
                start: "top 88%",
                once: true,
              },
            },
          );
        }
      });
    }, contentWrapRef);

    return () => ctx.revert();
  }, [currentView, activeSearchQuery, playerSession, searching, catalogLoaded]);

  const executeSearch = useCallback(async (rawQuery: string, pushUrl = true) => {
    const q = rawQuery.trim();
    setPlayerSession(null);
    setCurrentView("search");
    setRoutePath("/search");
    setSearchInput(q);
    setActiveSearchQuery(q);

    const targetUrl = q ? `/search?q=${encodeURIComponent(q)}` : "/search";
    if (pushUrl && `${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.pushState(null, "", targetUrl);
    }

    if (!q) {
      setSearchMovieTv([]);
      setSearchAnime([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const { movieTvResults, animeResults } = await searchCatalog(q);
      setSearchMovieTv(movieTvResults);
      setSearchAnime(animeResults);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    if (initialRoute.query) {
      executeSearch(initialRoute.query, false);
    }
  }, [initialRoute.query, executeSearch]);

  const switchView = useCallback((next: NavView, customPath?: string) => {
    setPlayerSession(null);
    if (next !== "search") {
      setActiveSearchQuery("");
    }
    setCurrentView(next);
    const targetPath = customPath || VIEW_PATHS[next];
    setRoutePath(targetPath);
    if (window.location.pathname !== targetPath || window.location.search) {
      window.history.pushState(null, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const navigateByPath = useCallback(
    (path: string) => {
      const clean = path.split("?")[0].replace(/\/+$/, "") || "/";
      const seoCollection = SEO_COLLECTION_MAP[clean];
      if (seoCollection) {
        switchView(seoCollection.view, seoCollection.path);
        return;
      }
      if (clean === "/movies") switchView("movie");
      else if (clean === "/series") switchView("series");
      else if (clean === "/anime") switchView("anime");
      else if (clean === "/community-chat" || clean === "/chat") switchView("chat");
      else if (clean === "/search") switchView("search");
      else if (clean === "/watchlist" || clean === "/list") switchView("list");
      else if (clean === "/dmca") switchView("dmca");
      else if (clean === "/terms") switchView("terms");
      else if (clean === "/privacy") switchView("privacy");
      else switchView("all");
    },
    [switchView],
  );

  useEffect(() => {
    const onPopState = () => {
      const next = parseLocationRoute();
      setPlayerSession(null);
      setCurrentView(next.view);
      setRoutePath(next.routePath);
      if (next.view === "search" && next.query) {
        executeSearch(next.query, false);
      } else {
        setActiveSearchQuery("");
        setSearchInput("");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [executeSearch]);

  useEffect(() => {
    if (currentView === "search") {
      const id = setTimeout(() => searchPageInputRef.current?.focus(), 80);
      return () => clearTimeout(id);
    }
  }, [currentView]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const targetEl = e.target as HTMLElement | null;
      const tag = targetEl?.tagName ?? "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(targetEl?.isContentEditable);

      if (e.key === "Escape") {
        setStyleOpen(false);
        return;
      }

      if (typing) return;

      if (e.key === "/" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        switchView("search");
        return;
      }

      if (e.key === "1") switchView("all");
      else if (e.key === "2") switchView("movie");
      else if (e.key === "3") switchView("series");
      else if (e.key === "4") switchView("anime");
      else if (e.key === "5") switchView("list");
      else if (e.key === "6") switchView("chat");
      else if (e.key === "7") switchView("search");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [switchView]);

  const savedIds = useMemo(() => new Set(watchlist.map((w) => String(w.id))), [watchlist]);
  const isSaved = useCallback((id: string | number) => savedIds.has(String(id)), [savedIds]);

  const toggleWatchlist = useCallback((item: WatchlistItem) => {
    setWatchlist((prev) => {
      const key = String(item.id);
      const exists = prev.some((w) => String(w.id) === key);
      if (exists) {
        setToast(`Removed "${item.name}" from your list`);
        return prev.filter((w) => String(w.id) !== key);
      }
      setToast(`Added "${item.name}" to your list`);
      return [item, ...prev];
    });
  }, []);

  const openMediaPlayer = useCallback((item: MediaItem) => {
    setPlayerSession({ kind: "media", item });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openAnimePlayer = useCallback((id: number, title: string, episodes: number) => {
    setPlayerSession({ kind: "anime", id, title, episodes: episodes || 12, startEp: 1 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const runSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      switchView("search");
      return;
    }
    await executeSearch(q, true);
  };

  const heroPool = useMemo<HeroSpotlight[]>(() => {
    const pool: HeroSpotlight[] = [];
    movies.slice(0, 4).forEach((m) => {
      pool.push({
        title: m.name,
        meta: `${m.year || "2024"} · Movie · ${(m.genres || []).slice(0, 2).join(" / ") || "HD"}`,
        summary: m.description,
        backdrop: m.backdrop,
        poster: m.poster,
        raw: m,
        onPlay: () => openMediaPlayer(m),
      });
    });
    series.slice(0, 2).forEach((s) => {
      pool.push({
        title: s.name,
        meta: `${s.year || "2024"} · Series · ${(s.genres || []).slice(0, 2).join(" / ") || "HD"}`,
        summary: s.description,
        backdrop: s.backdrop,
        poster: s.poster,
        raw: s,
        onPlay: () => openMediaPlayer(s),
      });
    });
    anime.slice(0, 2).forEach((a) => {
      const title = a.title?.english || a.title?.romaji || "Anime";
      const eps = a.episodes || 12;
      const poster = a.coverImage?.large || "";
      pool.push({
        title,
        meta: `${eps} Episodes · Anime`,
        summary: "Watch subtitled or dubbed anime streams instantly across multiple servers.",
        backdrop: a.bannerImage || poster,
        poster,
        raw: { id: a.id, name: title, kind: "anime", episodes: eps, poster },
        onPlay: () => openAnimePlayer(a.id, title, eps),
      });
    });
    return pool;
  }, [movies, series, anime, openMediaPlayer, openAnimePlayer]);

  useEffect(() => {
    if (heroPool.length <= 1) return;
    const id = setInterval(() => {
      setSpotlightIndex((i) => (i + 1) % heroPool.length);
    }, 8500);
    return () => clearInterval(id);
  }, [heroPool.length]);

  const tvRecsPool = useMemo(() => {
    const base = [...series, ...TV_RECOMMENDATION_FALLBACKS.map((s) => formatMovieItem(s, "series"))];
    const unique = dedupeById(base);
    if (tvGenreFilter === "All") return unique.slice(0, 4);
    const filtered = unique.filter((s) =>
      (s.genres || []).some((g) => g.toLowerCase().includes(tvGenreFilter.toLowerCase())),
    );
    return (filtered.length > 0 ? filtered : unique).slice(0, 4);
  }, [series, tvGenreFilter]);

  const fromImage = async (f: File) => {
    const url = URL.createObjectURL(f);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const argb = await sourceColorFromImage(img);
      setSeed(hexFromArgb(argb).toUpperCase());
    } catch {
      setToast(t.failed);
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const navItems: { id: NavView; label: string; icon: string; badge?: number }[] = [
    { id: "all", label: "Home", icon: "home" },
    { id: "movie", label: "Movies", icon: "movie" },
    { id: "series", label: "Series", icon: "tv" },
    { id: "anime", label: "Anime", icon: "animation" },
    { id: "list", label: "List", icon: "format_list_bulleted", badge: watchlist.length },
    { id: "chat", label: "Chat", icon: "chat_bubble" },
  ];

  const isHomeCatalog = !playerSession && currentView === "all";
  const overHero = isHomeCatalog && atHeroTop;

  return (
    <div className="app">
      <Backdrop />
      <div className={`top-blur-veil${overHero ? " over-hero" : ""}`} aria-hidden="true" />

      <header className={`topbar${overHero ? " over-hero" : ""}`}>
        <a
          href="/"
          className="logo"
          style={{ textDecoration: "none" }}
          onClick={(e) => {
            e.preventDefault();
            switchView("all");
          }}
        >
          <Logo />
        </a>

        <div className="actions">
          <IconButton
            icon="search"
            title="Search catalog (/)"
            onClick={() => switchView("search")}
            active={!playerSession && currentView === "search"}
          />
          <IconButton icon="palette" title={t.style} onClick={() => setStyleOpen((v) => !v)} active={styleOpen} />
          <IconButton
            icon={theme === "dark" ? "dark_mode" : theme === "light" ? "light_mode" : "contrast"}
            title={`${t.theme}: ${t[theme]}`}
            onClick={() =>
              setTheme(theme === "system" ? (dark ? "light" : "dark") : theme === "dark" ? "light" : "system")
            }
          />
        </div>
      </header>

      <div className="mornye-body">
        <main id="top" className={`stv-shell${isHomeCatalog ? " is-home" : ""}`}>
          {isHomeCatalog && (
            <HeroBillboard
              pool={heroPool}
              spotlightIndex={spotlightIndex}
              onSelectIndex={setSpotlightIndex}
              isSaved={isSaved}
              onToggleWatchlist={toggleWatchlist}
            />
          )}
          <div ref={contentWrapRef} className="wrap">
            {playerSession ? (
              <PlayerWorkspace
                session={playerSession}
                animeType={animeType}
                onChangeAnimeType={setAnimeType}
                onClose={() => setPlayerSession(null)}
              />
            ) : isHomeCatalog ? (
              <>
                <div className="stv-domain-pill">
                  <span className="stv-domain-mark" aria-hidden="true">
                    <Morph shape="cookie" size={26} />
                  </span>
                  <div className="stv-domain-copy">
                    <span className="stv-domain-title">The main domain is now couchloop.co.uk</span>
                    <div className="stv-domain-links">
                      <span>Alternative domain:</span>
                      <a href="https://kinema.pntr.dev" target="_blank" rel="noopener noreferrer">
                        kinema.pntr.dev
                      </a>
                      <span aria-hidden="true">·</span>
                      <span className="stv-domain-soon">More mirrors coming soon</span>
                    </div>
                  </div>
                </div>

                <section className="stv-shelf">
                  <div className="stv-shelf-head">
                    <h2>
                      <em>Trending</em> movies
                    </h2>
                    <button type="button" className="stv-shelf-link" onClick={() => switchView("movie")}>
                      <span>View all</span>
                      <span className="ms" style={{ fontSize: 18 }}>
                        chevron_right
                      </span>
                    </button>
                  </div>
                  <PosterShelf
                    items={movies}
                    isSaved={isSaved}
                    onToggleWatchlist={toggleWatchlist}
                    onOpenMedia={openMediaPlayer}
                    onOpenAnime={openAnimePlayer}
                  />
                </section>

                <StreamingNetworkShelf
                  kind="movie"
                  isSaved={isSaved}
                  onToggleWatchlist={toggleWatchlist}
                  onOpenMedia={openMediaPlayer}
                  onOpenAnime={openAnimePlayer}
                  onViewAll={() => switchView("movie")}
                />

                <StreamingNetworkShelf
                  kind="series"
                  isSaved={isSaved}
                  onToggleWatchlist={toggleWatchlist}
                  onOpenMedia={openMediaPlayer}
                  onOpenAnime={openAnimePlayer}
                  onViewAll={() => switchView("series")}
                />

                <StreamingNetworkShelf
                  kind="anime"
                  isSaved={isSaved}
                  onToggleWatchlist={toggleWatchlist}
                  onOpenMedia={openMediaPlayer}
                  onOpenAnime={openAnimePlayer}
                  onViewAll={() => switchView("anime")}
                  extraHeadControls={
                    <>
                      <button
                        type="button"
                        className={`filter-chip${animeType === "sub" ? " on" : ""}`}
                        onClick={() => setAnimeType("sub")}
                      >
                        Subtitled (Sub)
                      </button>
                      <button
                        type="button"
                        className={`filter-chip${animeType === "dub" ? " on" : ""}`}
                        onClick={() => setAnimeType("dub")}
                      >
                        English (Dub)
                      </button>
                    </>
                  }
                />

                <section className="stv-shelf">
                  <div className="stv-shelf-head">
                    <h2>
                      <em>TV show</em> recommendations
                    </h2>
                    <button type="button" className="stv-shelf-link" onClick={() => switchView("series")}>
                      <span>View all</span>
                      <span className="ms" style={{ fontSize: 18 }}>
                        chevron_right
                      </span>
                    </button>
                  </div>
                  <div className="stv-chips-row">
                    {TV_GENRES.map((genre) => (
                      <button
                        key={genre}
                        type="button"
                        className={`filter-chip${tvGenreFilter === genre ? " on" : ""}`}
                        onClick={() => setTvGenreFilter(genre)}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                  <div className="stv-landscape-grid">
                    {tvRecsPool.map((show) => (
                      <LandscapeShowCard key={show.id} show={show} onOpenMedia={openMediaPlayer} />
                    ))}
                  </div>
                </section>

                <section className="stv-shelf">
                  <div className="stv-shelf-head">
                    <h2>
                      <em>Trending</em> series
                    </h2>
                    <button type="button" className="stv-shelf-link" onClick={() => switchView("series")}>
                      <span>View all</span>
                      <span className="ms" style={{ fontSize: 18 }}>
                        chevron_right
                      </span>
                    </button>
                  </div>
                  <PosterShelf
                    items={series}
                    isSaved={isSaved}
                    onToggleWatchlist={toggleWatchlist}
                    onOpenMedia={openMediaPlayer}
                    onOpenAnime={openAnimePlayer}
                  />
                </section>

                <section className="stv-shelf">
                  <div className="stv-shelf-head">
                    <h2>
                      <em>Top rated</em> movies
                    </h2>
                  </div>
                  <PosterShelf
                    items={topRatedMovies}
                    isSaved={isSaved}
                    onToggleWatchlist={toggleWatchlist}
                    onOpenMedia={openMediaPlayer}
                    onOpenAnime={openAnimePlayer}
                  />
                </section>

                <section className="stv-shelf">
                  <div className="stv-shelf-head">
                    <h2>
                      <em>Top rated</em> series
                    </h2>
                  </div>
                  <PosterShelf
                    items={topRatedSeries}
                    isSaved={isSaved}
                    onToggleWatchlist={toggleWatchlist}
                    onOpenMedia={openMediaPlayer}
                    onOpenAnime={openAnimePlayer}
                  />
                </section>
              </>
            ) : currentView === "search" ? (
              <section className="stv-shelf">
                <div className="stv-shelf-head">
                  <h2>
                    {activeSearchQuery ? (
                      <>
                        Results for <em>“{activeSearchQuery}”</em>
                      </>
                    ) : (
                      <>
                        <em>Search</em> catalog
                      </>
                    )}
                  </h2>
                  {activeSearchQuery && (
                    <button
                      type="button"
                      className="btn tonal"
                      onClick={() => executeSearch("", true)}
                    >
                      <span className="ms">close</span>
                      <span>Clear search</span>
                    </button>
                  )}
                </div>

                <div className="stv-search-page-card">
                  <form className="stv-search-page-form" onSubmit={runSearch}>
                    <Glyph name="search" size={20} />
                    <input
                      ref={searchPageInputRef}
                      type="search"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search movies, series, anime..."
                      aria-label="Search movies, series, and anime"
                    />
                    <button type="submit" className="btn filled">
                      Search
                    </button>
                  </form>

                  <div className="stv-search-quick">
                    <span className="stv-search-quick-label">Try searching:</span>
                    {QUICK_SEARCH_TERMS.map((term) => (
                      <a
                        key={term}
                        href={`/search?q=${encodeURIComponent(term)}`}
                        className={`filter-chip${activeSearchQuery.toLowerCase() === term.toLowerCase() ? " on" : ""}`}
                        style={{ textDecoration: "none" }}
                        onClick={(e) => {
                          e.preventDefault();
                          executeSearch(term, true);
                        }}
                      >
                        {term}
                      </a>
                    ))}
                  </div>
                </div>

                {searching ? (
                  <div className="stv-empty">Searching movies, series, and anime...</div>
                ) : !activeSearchQuery ? (
                  <div className="stv-empty">
                    Enter a title above to search across all movies, TV series, and anime.
                  </div>
                ) : searchMovieTv.length === 0 && searchAnime.length === 0 ? (
                  <div className="stv-empty">No results found for “{activeSearchQuery}”.</div>
                ) : (
                  <div className="stv-grid">
                    {searchMovieTv.map((item) => (
                      <PosterCard
                        key={`${item.type}-${item.id}`}
                        item={item}
                        isSaved={isSaved(item.id)}
                        onToggleWatchlist={toggleWatchlist}
                        onOpenMedia={openMediaPlayer}
                        onOpenAnime={openAnimePlayer}
                      />
                    ))}
                    {searchAnime.map((item) => (
                      <PosterCard
                        key={`anime-${item.id}`}
                        item={item}
                        isSaved={isSaved(item.id)}
                        onToggleWatchlist={toggleWatchlist}
                        onOpenMedia={openMediaPlayer}
                        onOpenAnime={openAnimePlayer}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : currentView === "movie" || currentView === "series" || currentView === "anime" ? (
              <>
                {SEO_COLLECTION_MAP[routePath] && (
                  <section className="stv-collection-intro">
                    <h1>{SEO_COLLECTION_MAP[routePath].heading}</h1>
                    <p>{SEO_COLLECTION_MAP[routePath].subtitle}</p>
                    <nav className="stv-collection-links" aria-label="Related collections">
                      {SEO_COLLECTIONS.filter((c) => c.path !== routePath).map((c) => (
                        <a
                          key={c.path}
                          href={c.path}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateByPath(c.path);
                          }}
                        >
                          {c.heading}
                        </a>
                      ))}
                    </nav>
                  </section>
                )}
                <CatalogBrowser
                  mode={currentView}
                  animeType={animeType}
                  onChangeAnimeType={setAnimeType}
                  isSaved={isSaved}
                  onToggleWatchlist={toggleWatchlist}
                  onOpenMedia={openMediaPlayer}
                  onOpenAnime={openAnimePlayer}
                />
              </>
            ) : currentView === "chat" ? (
              <CommunityChat onToast={setToast} />
            ) : currentView === "dmca" || currentView === "terms" || currentView === "privacy" ? (
              <LegalDocumentView
                kind={currentView}
                onBackHome={() => switchView("all")}
                onNavigate={navigateByPath}
              />
            ) : (
              <section className="stv-shelf">
                <div className="stv-shelf-head">
                  <h2>
                    <em>My</em> watchlist
                  </h2>
                </div>
                {watchlist.length > 0 ? (
                  <div className="stv-grid">
                    {watchlist.map((item) => (
                      <PosterCard
                        key={String(item.id)}
                        item={item}
                        isSaved={isSaved(item.id)}
                        onToggleWatchlist={toggleWatchlist}
                        onOpenMedia={openMediaPlayer}
                        onOpenAnime={openAnimePlayer}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="stv-empty">
                    Your watchlist is empty. Click <strong>+</strong> on any poster to save titles for later.
                  </div>
                )}
              </section>
            )}
          </div>
        </main>

        <MornyeFooter onNavigate={navigateByPath} />
      </div>

      {hasSvgBackdrop && (
        <svg
          width="0"
          height="0"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
          aria-hidden="true"
        >
          <defs>
            <filter
              id="nav-liquid-glass"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              primitiveUnits="objectBoundingBox"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                ref={feImageRef}
                href={initialGlassMapUrl}
                x="0"
                y="0"
                width="1"
                height="1"
                preserveAspectRatio="none"
                result="map"
              />
              <feGaussianBlur in="SourceGraphic" stdDeviation="0.012" result="blur" />
              <feColorMatrix
                type="matrix"
                in="blur"
                result="brightened"
                values={
                  dark
                    ? "1.28 0 0 0 0.035  0 1.28 0 0 0.035  0 0 1.28 0 0.035  0 0 0 1 0"
                    : "1.12 0 0 0 0.02   0 1.12 0 0 0.02   0 0 1.12 0 0.02   0 0 0 1 0"
                }
              />
              <feDisplacementMap
                in="brightened"
                in2="map"
                scale="0.45"
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>
      )}

      <nav className="nav-pill nav-dock" aria-label="Main navigation">
        <span className="nav-dock-backdrop" aria-hidden="true" />
        <div ref={navPillRef} className="nav-dock-track">
          <span
            ref={navBgRef}
            className="nav-item-bg"
            style={{
              top: 6,
              bottom: 6,
              left: 6,
              right: "auto",
              opacity: 0,
              pointerEvents: "none",
              ...(hasSvgBackdrop
                ? {
                    backdropFilter: "url(#nav-liquid-glass)",
                    WebkitBackdropFilter: "url(#nav-liquid-glass)",
                  }
                : {}),
            }}
            aria-hidden="true"
          />
          {navItems.map((item) => {
            const active = showActiveNav && currentView === item.id;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  navItemRefs.current[item.id] = el;
                }}
                href={VIEW_PATHS[item.id]}
                className={`nav-item${active ? " on" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  switchView(item.id);
                }}
              >
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="stv-nav-badge">{item.badge}</span>
                )}
                <span className="nav-item-label">
                  <span className="ms" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      {styleOpen && (
        <Sheet key="style-sheet" wide={wide} title={t.style} onClose={() => setStyleOpen(false)} t={t}>
          <Section title={t.seed}>
            <div className="swatches">
              {SEEDS.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`swatch${seed.toUpperCase() === s ? " on" : ""}`}
                  style={{ background: s }}
                  onClick={() => setSeed(s)}
                  onMouseEnter={(e) => {
                    if (!prefersReducedMotion()) gsap.to(e.currentTarget, { scale: 1.1, duration: 0.22, ease: "back.out(2)" });
                  }}
                  onMouseLeave={(e) => {
                    if (!prefersReducedMotion()) gsap.to(e.currentTarget, { scale: 1, duration: 0.22, ease: "power2.out" });
                  }}
                  aria-label={s}
                >
                  {seed.toUpperCase() === s && <Glyph name="check" size={20} />}
                </button>
              ))}
              <label
                className={`swatch custom${!SEEDS.includes(seed.toUpperCase()) ? " on" : ""}`}
                title={t.custom}
                style={{ background: seed }}
              >
                <Glyph name="palette" size={20} />
                <input type="color" value={seed} onChange={(e) => setSeed(e.target.value.toUpperCase())} />
              </label>
            </div>
            <label className="from-avatar file">
              <Glyph name="add_photo_alternate" size={22} />
              {t.fromImage}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) fromImage(f);
                  e.target.value = "";
                }}
              />
            </label>
          </Section>

          <Section title={t.scheme}>
            <div className="chips-wrap">
              {(Object.keys(t.schemes) as SchemeName[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`filter-chip${scheme === s ? " on" : ""}`}
                  onClick={() => setScheme(s)}
                >
                  {scheme === s && <Glyph name="check" size={18} />}
                  {t.schemes[s]}
                </button>
              ))}
            </div>
          </Section>

          <Section>
            <Button
              kind="text"
              icon="restart_alt"
              onClick={() => {
                setSeed("#FF5CA8");
                setScheme("monochrome");
                setTheme("system");
              }}
            >
              {t.reset}
            </Button>
          </Section>
        </Sheet>
      )}

      {toast && (
        <div ref={toastRef} className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}

function Logo() {
  const shape = useCycle(CYCLE, 2600);
  const markRef = useRef<HTMLSpanElement>(null);

  return (
    <>
      <span
        ref={markRef}
        className="logo-mark"
        onMouseEnter={() => {
          if (!markRef.current || prefersReducedMotion()) return;
          gsap.to(markRef.current, { rotation: "+=90", scale: 1.12, duration: 0.45, ease: "back.out(1.8)" });
        }}
        onMouseLeave={() => {
          if (!markRef.current || prefersReducedMotion()) return;
          gsap.to(markRef.current, { scale: 1, duration: 0.35, ease: "power2.out" });
        }}
      >
        <Morph shape={shape} size={34} />
      </span>
      <span className="logo-text">CouchLoop</span>
    </>
  );
}

function Backdrop() {
  const a = useCycle(CYCLE, 5200);
  const b = useCycle([...CYCLE].reverse(), 6100);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(".bd-a", {
        y: 28,
        x: -18,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
      gsap.to(".bd-b", {
        y: -24,
        x: 20,
        duration: 8.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, wrapRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapRef} className="backdrop" aria-hidden="true">
      <Morph shape={a} size={620} className="bd bd-a" />
      <Morph shape={b} size={420} className="bd bd-b" />
    </div>
  );
}

function Sheet({
  title,
  children,
  onClose,
  wide,
  t,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide: boolean;
  t: Dict;
}) {
  const asideRef = useRef<HTMLElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (scrimRef.current) {
      gsap.fromTo(scrimRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" });
    }
    if (asideRef.current) {
      const from = wide ? { x: 480, opacity: 0.4 } : { y: 360, opacity: 0.5 };
      gsap.fromTo(
        asideRef.current,
        from,
        { x: 0, y: 0, opacity: 1, duration: 0.42, ease: "power3.out" },
      );
    }
  }, [wide]);

  return (
    <>
      {!wide && <div ref={scrimRef} className="scrim sheet-scrim" onClick={onClose} />}
      <aside ref={asideRef} className={`sheet${wide ? " side" : " bottom"}`}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <IconButton icon="close" title={t.close} onClick={onClose} />
        </div>
        <div className="sheet-body">{children}</div>
      </aside>
    </>
  );
}
