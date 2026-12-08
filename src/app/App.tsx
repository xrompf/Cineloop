import { hexFromArgb, sourceColorFromImage } from "@material/material-color-utilities";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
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
import type {
  AnimeItem,
  DockNavView,
  HeroSpotlight,
  MediaItem,
  NavView,
  WatchlistItem,
} from "../shuttletv/types";
import { CommunityChat } from "../chat/CommunityChat";
import { DICTS, type Dict } from "./i18n";
import { LucidHeading, LucidWords } from "./lucidMotion";
import { LegalView, MornyeFooter, PromoAdView } from "./MornyeViews";
import { NavIcon } from "./NavIcons";
import { HOME_FAQS, SEO_ROUTES, SEO_ROUTE_BY_PATH } from "./seoRoutes";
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
  promo: "/promo",
  dmca: "/dmca",
  terms: "/terms",
  privacy: "/privacy",
};

const DOCK_VIEWS: NavView[] = ["all", "movie", "series", "anime", "list", "chat"];

const QUICK_SEARCH_TERMS = ["Dune", "Breaking Bad", "Interstellar", "Attack on Titan", "Malayalam", "One Piece"];

type InstallPlatform = "windows" | "arch" | "android";

interface InstallBinary {
  id: string;
  platform: InstallPlatform;
  title: string;
  meta: string;
  size: string;
  file: string;
  icon: string;
  cmd?: string;
}

const INSTALL_BINARIES: InstallBinary[] = [
  {
    id: "win-setup",
    platform: "windows",
    title: "Windows Installer",
    meta: "Windows 10/11 · x64 Setup (.exe)",
    size: "77.9 MB",
    file: "couchloop-windows-setup.exe",
    icon: "desktop_windows",
  },
  {
    id: "win-portable",
    platform: "windows",
    title: "Windows Portable",
    meta: "Windows 10/11 · No install needed (.exe)",
    size: "77.7 MB",
    file: "couchloop-windows-portable.exe",
    icon: "folder_zip",
  },
  {
    id: "arch-pacman",
    platform: "arch",
    title: "Arch Linux Package",
    meta: "Arch / Manjaro / EndeavourOS · x64 (.pacman)",
    size: "71.6 MB",
    file: "couchloop-archlinux-x64.pacman",
    icon: "brand:archlinux",
    cmd: "sudo pacman -U couchloop-archlinux-x64.pacman",
  },
  {
    id: "android-apk",
    platform: "android",
    title: "Android App",
    meta: "Android 8.0+ · Universal (.apk)",
    size: "15.8 MB",
    file: "couchloop.apk",
    icon: "brand:android",
  },
];

function detectPreferredPlatform(): InstallPlatform {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "android";
  if (ua.includes("linux") && !ua.includes("android")) return "arch";
  return "windows";
}

function parseLocationRoute(): { view: NavView; query: string; routePath: string } {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q")?.trim() || "";

  const seoMeta = SEO_ROUTE_BY_PATH[path];
  if (seoMeta) return { view: seoMeta.view, query: "", routePath: seoMeta.path };

  if (path === "/movies") return { view: "movie", query: "", routePath: "/movies" };
  if (path === "/series") return { view: "series", query: "", routePath: "/series" };
  if (path === "/anime") return { view: "anime", query: "", routePath: "/anime" };
  if (path === "/community-chat" || path === "/chat") {
    return { view: "chat", query: "", routePath: "/community-chat" };
  }
  if (path === "/watchlist" || path === "/list") return { view: "list", query: "", routePath: "/list" };
  if (path === "/promo" || path === "/ad") return { view: "promo", query: "", routePath: "/promo" };
  if (path === "/dmca") return { view: "dmca", query: "", routePath: "/dmca" };
  if (path === "/terms") return { view: "terms", query: "", routePath: "/terms" };
  if (path === "/privacy") return { view: "privacy", query: "", routePath: "/privacy" };
  if (path === "/search" || q) return { view: "search", query: q, routePath: "/search" };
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

  const [seed, setSeed] = useState<string>(() => read<string>("ep:seed", "#FF5CA8"));
  const [scheme, setScheme] = useState<SchemeName>(() => {
    const saved = read<string>("ep:scheme", "monochrome");
    return Object.prototype.hasOwnProperty.call(t.schemes, saved) ? (saved as SchemeName) : "monochrome";
  });
  const [theme, setTheme] = useState<Theme>(() => read<Theme>("ep:theme", "system"));
  const dark = useDark(theme);
  const wide = useWide();
  const [styleOpen, setStyleOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const preferredPlatform = useMemo(() => detectPreferredPlatform(), []);
  const [isScrolledTop, setIsScrolledTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setIsScrolledTop(window.scrollY < 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const navPillRef = useRef<HTMLElement>(null);
  const navBgRef = useRef<HTMLSpanElement>(null);
  const navItemRefs = useRef<Partial<Record<NavView, HTMLElement | null>>>({});
  const prevNavPosRef = useRef<{ x: number; width: number; view: NavView } | null>(null);
  const navPillAnimRef = useRef<Animation | null>(null);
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

  const applyPaletteToRoot = useCallback(
    (pal: Record<string, string>, isDark: boolean, seedHex: string) => {
      const root = document.documentElement;
      for (const [k, v] of Object.entries(pal)) root.style.setProperty(`--${kebab(k)}`, v);
      root.style.colorScheme = isDark ? "dark" : "light";
      root.dataset.theme = isDark ? "dark" : "light";
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) themeMeta.setAttribute("content", pal.surface || seedHex);
    },
    [],
  );

  const p = useMemo(() => palette(seed, scheme, dark), [seed, scheme, dark]);
  useEffect(() => {
    applyPaletteToRoot(p, dark, seed);
  }, [applyPaletteToRoot, p, dark, seed]);

  // Lucid light-to-dark (and dark-to-light) circular View Transition reveal
  const handleToggleTheme = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const nextTheme: Theme = theme === "system" ? (dark ? "light" : "dark") : theme === "dark" ? "light" : "system";
      const sysDark = matchMedia("(prefers-color-scheme: dark)").matches;
      const nextDark = nextTheme === "system" ? sysDark : nextTheme === "dark";

      const startVT = (
        document as Document & {
          startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
        }
      ).startViewTransition?.bind(document);

      if (!startVT || prefersReducedMotion() || nextDark === dark) {
        setTheme(nextTheme);
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX > 0 ? e.clientX : rect.left + rect.width / 2;
      const y = e.clientY > 0 ? e.clientY : rect.top + rect.height / 2;
      const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

      const root = document.documentElement;
      root.classList.add("theme-vt");

      const vt = startVT(() => {
        const nextPalette = palette(seed, scheme, nextDark);
        applyPaletteToRoot(nextPalette, nextDark, seed);
        flushSync(() => setTheme(nextTheme));
      });

      vt.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
            },
            {
              duration: 600,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});

      vt.finished
        .catch(() => {})
        .finally(() => {
          root.classList.remove("theme-vt");
        });
    },
    [applyPaletteToRoot, dark, scheme, seed, theme],
  );

  // Dynamic SEO metadata, canonical URL, hreflang, robots & Schema.org JSON-LD
  useEffect(() => {
    const seoRoute = playerSession ? undefined : SEO_ROUTE_BY_PATH[routePath];
    let pageTitle = "CouchLoop – Watch Free Movies Online HD, TV Shows & Anime";
    let pageDesc =
      "Watch free movies online in HD, stream 10,000+ TV series, and watch anime online free SUB & DUB on CouchLoop—zero ads, daily updates, no account required.";
    let pageKeywords =
      "watch movies online free, free movies online, best free movies website 2026, watch free movies no ads, watch anime online free, free anime streaming, sub dub anime, hianime alternative, hianimes.se, hianime.ba, aniwatch, aniwatchtv, animeback, tsukuyomi, 9anime alternative, free anime sub and dub, free anime Malayalam, free TV series online, fmovies, fmovies free, fmoviesis, 123movies, putlocker, hdtoday, gomovies, Free - All movies list, soap2day alternative, cineby alternative, aniwaves alternative, shuttletv alternative, Hindi dubbed movies, CouchLoop";
    let crumbName = "Home";
    const resolvedPath = seoRoute ? seoRoute.path : VIEW_PATHS[currentView];
    const isThinUtility = !playerSession && (currentView === "list" || (currentView === "search" && Boolean(activeSearchQuery)));

    if (playerSession) {
      const playingTitle = playerSession.kind === "media" ? playerSession.item.name : playerSession.title;
      pageTitle = `${playingTitle} – Watch Free HD on CouchLoop`;
      pageDesc = `Stream ${playingTitle} in HD with instant episode, language, and server switching on CouchLoop.`;
      pageKeywords = `watch ${playingTitle} online free, stream ${playingTitle} HD, ${playingTitle} sub dub, CouchLoop`;
      crumbName = playingTitle;
    } else if (seoRoute) {
      pageTitle = seoRoute.title;
      pageDesc = seoRoute.description;
      pageKeywords = seoRoute.keywords;
      crumbName = seoRoute.heading;
    } else if (currentView === "search") {
      pageTitle = activeSearchQuery
        ? `Search: ${activeSearchQuery} – CouchLoop`
        : "Search Free Movies, Series & Anime | CouchLoop";
      pageDesc = activeSearchQuery
        ? `Browse free movies, TV series, and anime matching "${activeSearchQuery}" on CouchLoop.`
        : "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.";
      crumbName = activeSearchQuery ? `Search: ${activeSearchQuery}` : "Search";
    } else if (currentView === "movie") {
      pageTitle = "Free Movies in English & HD Films 2026 | CouchLoop";
      pageDesc =
        "Watch trending and top-rated free movies online in HD organized by popularity and updated daily—zero ads and no registration on CouchLoop.";
      pageKeywords =
        "free movies online, watch movies online free, free movies in English, 1080p HD movies, fmovies, fmoviesis, fmovies free, 123movies, putlocker, hdtoday, gomovies, Free - All movies list, shuttletv alternative, CouchLoop";
      crumbName = "Movies";
    } else if (currentView === "series") {
      pageTitle = "Free TV Series Online – Popular Shows HD | CouchLoop";
      pageDesc =
        "Watch free TV series online in HD across drama, sci-fi, crime, action, and comedy with instant season and episode switching on CouchLoop.";
      pageKeywords =
        "free TV series online, watch TV shows free HD, cineby alternative, watchseries alternative, fmovies tv series, Netflix Prime Disney series free, CouchLoop";
      crumbName = "TV Series";
    } else if (currentView === "anime") {
      pageTitle = "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop";
      pageDesc =
        "Watch anime online free in HD with English Sub & Dub, Malayalam subtitles, smooth playback, and daily episode updates on CouchLoop—no account required.";
      pageKeywords =
        "watch anime online free, hianime alternative, hianimes.se, hianime.ba, aniwatch, aniwatchtv, animeback, tsukuyomi, 9anime alternative, free anime Malayalam, anime sub and dub, aniwaves alternative, CouchLoop";
      crumbName = "Anime";
    } else if (currentView === "list") {
      pageTitle = "My Watchlist – Saved Movies & Anime | CouchLoop";
      pageDesc = "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.";
      crumbName = "Watchlist";
    } else if (currentView === "chat") {
      pageTitle = "Community Chat – Live Rooms & Profiles | CouchLoop";
      pageDesc = "Join real-time community channels, reply to threads, and connect with members on CouchLoop.";
      crumbName = "Community Chat";
    } else if (currentView === "promo") {
      pageTitle = "CouchLoop Promo Video Ad (16s HD) | CouchLoop";
      pageDesc = "Watch and download the official 16-second HD CouchLoop promo video ad featuring movies, TV series, and anime streaming.";
      crumbName = "Promo Video Ad";
    } else if (currentView === "dmca") {
      pageTitle = "DMCA / Copyright Removal | CouchLoop";
      pageDesc = "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.";
      crumbName = "DMCA";
    } else if (currentView === "terms") {
      pageTitle = "Terms of Service | CouchLoop";
      pageDesc = "Review the Terms of Service governing use of CouchLoop.";
      crumbName = "Terms of Service";
    } else if (currentView === "privacy") {
      pageTitle = "Privacy Policy | CouchLoop";
      pageDesc = "Learn how CouchLoop handles local preferences, community chat data, and external links.";
      crumbName = "Privacy Policy";
    }

    document.title = pageTitle;

    const origin = "https://couchloop.co.uk";
    const canonicalUrl = `${origin}${resolvedPath}`;
    const setLink = (rel: string, href: string, extra?: Record<string, string>) => {
      const sel = extra?.hreflang ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]` : `link[rel="${rel}"]`;
      let el = document.querySelector<HTMLLinkElement>(sel);
      if (!el) {
        el = document.createElement("link");
        el.rel = rel;
        if (extra) {
          for (const [k, v] of Object.entries(extra)) el.setAttribute(k, v);
        }
        document.head.appendChild(el);
      }
      el.href = href;
    };
    setLink("canonical", canonicalUrl);
    setLink("alternate", canonicalUrl, { hreflang: "en" });
    setLink("alternate", canonicalUrl, { hreflang: "x-default" });

    const setMeta = (attr: "name" | "property", key: string, content: string) => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const ogImage = `${origin}/og-image.png`;
    setMeta(
      "name",
      "robots",
      isThinUtility
        ? "noindex, follow"
        : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
    );
    setMeta("name", "description", pageDesc);
    setMeta("name", "keywords", pageKeywords);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", pageDesc);
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:image:width", "1200");
    setMeta("property", "og:image:height", "630");
    setMeta("property", "og:image:type", "image/png");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", pageDesc);
    setMeta("name", "twitter:image", ogImage);

    const crumbs =
      resolvedPath === "/"
        ? [{ "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` }]
        : [
            { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
            { "@type": "ListItem", position: 2, name: crumbName, item: canonicalUrl },
          ];

    let ld = document.getElementById("couchloop-breadcrumb-ld") as HTMLScriptElement | null;
    if (!ld) {
      ld = document.createElement("script");
      ld.id = "couchloop-breadcrumb-ld";
      ld.type = "application/ld+json";
      document.head.appendChild(ld);
    }
    const graph: Record<string, unknown>[] = [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs,
      },
    ];
    if (seoRoute || currentView === "movie" || currentView === "series" || currentView === "anime") {
      graph.push({
        "@type": "CollectionPage",
        name: pageTitle,
        description: pageDesc,
        url: canonicalUrl,
        isPartOf: { "@type": "WebSite", name: "CouchLoop", url: `${origin}/` },
      });
    }
    if (seoRoute?.faqs?.length) {
      graph.push({
        "@type": "FAQPage",
        mainEntity: seoRoute.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      });
    }
    if (currentView === "promo") {
      graph.push({
        "@type": "VideoObject",
        name: "CouchLoop Launch Ad (16s HD)",
        description: pageDesc,
        thumbnailUrl: ogImage,
        uploadDate: "2026-12-07",
        duration: "PT16S",
        contentUrl: `${origin}/couchloop-ad.mp4`,
        embedUrl: `${origin}/promo`,
      });
    }
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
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

  // Lucid active pill indicator spring glide + stretch/squish animation on bottom dock
  const showActiveNav = !playerSession && DOCK_VIEWS.includes(currentView);
  useEffect(() => {
    const bg = navBgRef.current;
    if (!bg) return;
    const btn = showActiveNav ? navItemRefs.current[currentView] : null;
    if (!btn) {
      navPillAnimRef.current?.cancel();
      navPillAnimRef.current = null;
      bg.style.opacity = "0";
      prevNavPosRef.current = null;
      return;
    }

    const x = btn.offsetLeft - 6;
    const width = btn.offsetWidth;
    const dock = navPillRef.current;
    if (dock && dock.scrollWidth > dock.clientWidth) {
      const targetScrollLeft = Math.max(0, btn.offsetLeft - (dock.clientWidth - width) / 2);
      dock.scrollTo({ left: targetScrollLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }

    const prev = prevNavPosRef.current;

    if (prefersReducedMotion()) {
      bg.style.transition = "none";
      bg.style.transform = `translate3d(${x}px, 0, 0)`;
      bg.style.width = `${width}px`;
      bg.style.opacity = "1";
      prevNavPosRef.current = { x, width, view: currentView };
      return;
    }

    if (!prev) {
      bg.style.transition = "none";
      bg.style.transform = `translate3d(${x}px, 0, 0)`;
      bg.style.width = `${width}px`;
      void bg.offsetWidth;
      bg.style.transition = "";
      bg.style.opacity = "1";
      navPillAnimRef.current?.cancel();
      navPillAnimRef.current = bg.animate(
        [{ scale: "0.94 0.94" }, { scale: "1 1" }],
        { duration: 360, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
      );
    } else {
      bg.style.transition = "";
      bg.style.transform = `translate3d(${x}px, 0, 0)`;
      bg.style.width = `${width}px`;
      bg.style.opacity = "1";

      const dist = Math.abs(x - prev.x);
      if (prev.view !== currentView && dist > 4) {
        const stretchX = (1 + Math.min(0.14, dist / 900)).toFixed(3);
        const squashY = (1 - Math.min(0.06, dist / 2000)).toFixed(3);
        navPillAnimRef.current?.cancel();
        navPillAnimRef.current = bg.animate(
          [
            { scale: "1 1" },
            { scale: `${stretchX} ${squashY}`, offset: 0.24 },
            { scale: "0.985 1.015", offset: 0.64 },
            { scale: "1 1" },
          ],
          { duration: 460, easing: "cubic-bezier(0.33, 1, 0.68, 1)" },
        );
      }
    }

    prevNavPosRef.current = { x, width, view: currentView };
  }, [currentView, showActiveNav, watchlist.length, wide]);

  // GSAP ScrollTrigger container & card stagger animations (leaving headings to LucidWords / LucidHeading)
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
      }

      const intro = contentWrapRef.current!.querySelector(".stv-collection-intro");
      if (intro) {
        gsap.fromTo(
          intro.querySelectorAll("p, .stv-collection-links"),
          { y: 16, opacity: 0, filter: "blur(4px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.5, stagger: 0.07, ease: "power3.out", clearProps: "transform,filter" },
        );
      }

      const shelves = gsap.utils.toArray<HTMLElement>(".stv-shelf", contentWrapRef.current!);
      shelves.forEach((shelf, idx) => {
        const cards = shelf.querySelectorAll(".stv-card, .stv-landscape-card");
        if (idx === 0) {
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
      const seoMeta = SEO_ROUTE_BY_PATH[clean];
      if (seoMeta) {
        switchView(seoMeta.view, seoMeta.path);
        return;
      }
      if (clean === "/movies") switchView("movie");
      else if (clean === "/series") switchView("series");
      else if (clean === "/anime") switchView("anime");
      else if (clean === "/community-chat" || clean === "/chat") switchView("chat");
      else if (clean === "/search") switchView("search");
      else if (clean === "/watchlist" || clean === "/list") switchView("list");
      else if (clean === "/promo" || clean === "/ad") switchView("promo");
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
        setInstallOpen(false);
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

  const navItems: { id: DockNavView; label: string; badge?: number }[] = [
    { id: "all", label: "Home" },
    { id: "movie", label: "Movies" },
    { id: "series", label: "Series" },
    { id: "anime", label: "Anime" },
    { id: "list", label: "List", badge: watchlist.length },
    { id: "chat", label: "Chat" },
  ];

  const isHomeCatalog = !playerSession && currentView === "all";
  const overHero = isHomeCatalog && isScrolledTop;
  const activeSeoMeta = SEO_ROUTE_BY_PATH[routePath];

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
          <IconButton
            icon="palette"
            title={t.style}
            onClick={() => {
              setInstallOpen(false);
              setStyleOpen((v) => !v);
            }}
            active={styleOpen}
          />
          <IconButton
            icon={theme === "dark" ? "dark_mode" : theme === "light" ? "light_mode" : "contrast"}
            title={`${t.theme}: ${t[theme]}`}
            onClick={handleToggleTheme}
          />
          <button
            type="button"
            className="stv-install-btn"
            onClick={() => {
              setStyleOpen(false);
              setInstallOpen((v) => !v);
            }}
            aria-expanded={installOpen}
            title="Install CouchLoop 1.0 desktop & mobile binaries"
          >
            <Glyph name="download" size={18} />
            <span>Install</span>
          </button>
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
                    <LucidHeading>
                      <em>
                        <LucidWords text="Trending" />
                      </em>{" "}
                      <LucidWords text="movies" startIndex={1} />
                    </LucidHeading>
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
                    <LucidHeading>
                      <em>
                        <LucidWords text="TV show" />
                      </em>{" "}
                      <LucidWords text="recommendations" startIndex={2} />
                    </LucidHeading>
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
                    <LucidHeading>
                      <em>
                        <LucidWords text="Trending" />
                      </em>{" "}
                      <LucidWords text="series" startIndex={1} />
                    </LucidHeading>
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
                    <LucidHeading>
                      <em>
                        <LucidWords text="Top rated" />
                      </em>{" "}
                      <LucidWords text="movies" startIndex={2} />
                    </LucidHeading>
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
                    <LucidHeading>
                      <em>
                        <LucidWords text="Top rated" />
                      </em>{" "}
                      <LucidWords text="series" startIndex={2} />
                    </LucidHeading>
                  </div>
                  <PosterShelf
                    items={topRatedSeries}
                    isSaved={isSaved}
                    onToggleWatchlist={toggleWatchlist}
                    onOpenMedia={openMediaPlayer}
                    onOpenAnime={openAnimePlayer}
                  />
                </section>

                <section className="stv-faq-box" aria-label="Frequently Asked Questions">
                  <h2>Frequently Asked Questions</h2>
                  <div className="stv-faq-list">
                    {HOME_FAQS.map((faq) => (
                      <details key={faq.q} className="stv-faq-item">
                        <summary>{faq.q}</summary>
                        <p>{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              </>
            ) : currentView === "search" ? (
              <section className="stv-shelf">
                <div className="stv-shelf-head">
                  <h2 key={activeSearchQuery || "search-empty"}>
                    {activeSearchQuery ? (
                      <>
                        <LucidWords text="Results for" swap />{" "}
                        <em>
                          <LucidWords text={`“${activeSearchQuery}”`} startIndex={2} swap />
                        </em>
                      </>
                    ) : (
                      <>
                        <em>
                          <LucidWords text="Search" swap />
                        </em>{" "}
                        <LucidWords text="catalog" startIndex={1} swap />
                      </>
                    )}
                  </h2>
                  {activeSearchQuery && (
                    <button type="button" className="btn tonal" onClick={() => executeSearch("", true)}>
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
                {activeSeoMeta && (
                  <section className="stv-collection-intro">
                    <h1 key={activeSeoMeta.path}>
                      <LucidWords text={activeSeoMeta.heading} swap />
                    </h1>
                    <p>{activeSeoMeta.subtitle}</p>
                    <nav className="stv-collection-links" aria-label="Related collections">
                      {SEO_ROUTES.filter((r) => r.path !== routePath).map((r) => (
                        <a
                          key={r.path}
                          href={r.path}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateByPath(r.path);
                          }}
                        >
                          {r.heading}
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
                {activeSeoMeta && activeSeoMeta.faqs.length > 0 && (
                  <section className="stv-faq-box" aria-label={`${activeSeoMeta.heading} FAQ`}>
                    <h2>{activeSeoMeta.heading} — Frequently Asked Questions</h2>
                    <div className="stv-faq-list">
                      {activeSeoMeta.faqs.map((faq) => (
                        <details key={faq.q} className="stv-faq-item" open>
                          <summary>{faq.q}</summary>
                          <p>{faq.a}</p>
                        </details>
                      ))}
                    </div>
                  </section>
                )}
              </>
            ) : currentView === "chat" ? (
              <CommunityChat onToast={setToast} />
            ) : currentView === "promo" ? (
              <PromoAdView onBackHome={() => switchView("all")} />
            ) : currentView === "dmca" || currentView === "terms" || currentView === "privacy" ? (
              <LegalView
                kind={currentView}
                onBackHome={() => switchView("all")}
                onNavigate={navigateByPath}
              />
            ) : (
              <section className="stv-shelf">
                <div className="stv-shelf-head">
                  <LucidHeading>
                    <em>
                      <LucidWords text="My" />
                    </em>{" "}
                    <LucidWords text="watchlist" startIndex={1} />
                  </LucidHeading>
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

      <nav ref={navPillRef} className="nav-pill nav-dock" aria-label="Main navigation">
        <span
          ref={navBgRef}
          className="nav-item-bg"
          style={{ top: 6, bottom: 6, left: 6, right: "auto", opacity: 0, pointerEvents: "none" }}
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
                <NavIcon id={item.id} active={active} />
                <span>{item.label}</span>
              </span>
            </a>
          );
        })}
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

      {installOpen && (
        <Sheet key="install-sheet" wide={wide} title="Install CouchLoop 1.0" onClose={() => setInstallOpen(false)} t={t}>
          <Section>
            <p className="stv-install-lead">
              Download the native CouchLoop v1.0 app directly for your device — ad-free streaming, Material You design, and instant launch.
            </p>
          </Section>

          <Section title="Release Binaries (v1.0)">
            <div className="stv-install-list">
              {INSTALL_BINARIES.map((bin) => {
                const isRecommended = bin.platform === preferredPlatform;
                return (
                  <div key={bin.id} className={`stv-install-card${isRecommended ? " recommended" : ""}`}>
                    <div className="stv-install-row">
                      <div className="stv-install-info">
                        <span className="stv-install-icon" aria-hidden="true">
                          <Glyph name={bin.icon} size={22} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div className="stv-install-title">
                            <span>{bin.title}</span>
                            {isRecommended && <span className="stv-install-badge">Recommended</span>}
                          </div>
                          <div className="stv-install-meta">
                            {bin.meta} · {bin.size}
                          </div>
                        </div>
                      </div>
                      <a href={`/downloads/${bin.file}`} download={bin.file} className="stv-install-dl">
                        <Glyph name="download" size={16} />
                        <span>Download</span>
                      </a>
                    </div>
                    {bin.cmd && (
                      <div className="stv-install-cmd">
                        <code>{bin.cmd}</code>
                        <button
                          type="button"
                          className="stv-install-copy"
                          onClick={() => {
                            navigator.clipboard?.writeText(bin.cmd!).then(
                              () => setToast("Copied pacman install command"),
                              () => setToast("Copy command manually: " + bin.cmd),
                            );
                          }}
                        >
                          Copy
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Source Release">
            <a
              href="https://github.com/xrompf/install-couchloop/releases/tag/1.0"
              target="_blank"
              rel="noopener noreferrer"
              className="stv-install-dl"
              style={{ width: "fit-content" }}
            >
              <Glyph name="open_in_new" size={16} />
              <span>View v1.0 Release Notes on GitHub</span>
            </a>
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
