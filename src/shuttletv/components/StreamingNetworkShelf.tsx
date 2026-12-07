import gsap from "gsap";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LucidHeading, LucidWords } from "../../app/lucidMotion";
import { prefersReducedMotion } from "../../app/ui";
import {
  ANIME_PLATFORMS,
  fetchPlatformAnime,
  fetchPlatformMovies,
  fetchPlatformSeries,
  getPlatformAnimeFallbacks,
  getPlatformMovieFallbacks,
  getPlatformSeriesFallbacks,
  MOVIE_PLATFORMS,
  SERIES_PLATFORMS,
} from "../catalog";
import type { AnimeItem, MediaItem, WatchlistItem } from "../types";
import { PosterShelf } from "./MediaCard";

export interface PlatformOption {
  id: string;
  name: string;
}

export function PlatformIcon({ id }: { id: string }) {
  switch (id) {
    case "all":
      return (
        <span className="stv-plat-icon all" aria-hidden="true">
          <span className="ms" style={{ fontSize: 16 }}>
            apps
          </span>
        </span>
      );
    case "netflix":
      return (
        <span className="stv-plat-icon netflix" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="15" height="15">
            <path fill="#b20710" d="M6.5 3h3.2v18H6.5z" />
            <path fill="#b20710" d="M14.3 3h3.2v18h-3.2z" />
            <path fill="#e50914" d="M6.5 3h3.3l7.7 18h-3.3z" />
          </svg>
        </span>
      );
    case "prime":
      return (
        <span className="stv-plat-icon prime" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="19" height="19">
            <text
              x="12"
              y="10.8"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="6.1"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              prime
            </text>
            <path
              d="M5.5 13.5c4 2.4 9 2.4 13 0"
              fill="none"
              stroke="#00a8e1"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <path
              d="M16.8 12.6l2 .7-.8 1.9"
              fill="none"
              stroke="#00a8e1"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case "disney":
      return (
        <span className="stv-plat-icon disney" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <path
              d="M4.5 11.2c4.4-4.5 11.4-4.5 15.2-.2"
              fill="none"
              stroke="#7dd3fc"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <text
              x="12"
              y="16.2"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="5.4"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              Disney+
            </text>
          </svg>
        </span>
      );
    case "max":
      return (
        <span className="stv-plat-icon max" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <text
              x="12"
              y="10.8"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="5.4"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              HBO
            </text>
            <text
              x="12"
              y="17.2"
              textAnchor="middle"
              fill="#e2e8f0"
              fontSize="5.8"
              fontWeight="800"
              fontFamily="system-ui, sans-serif"
            >
              MAX
            </text>
          </svg>
        </span>
      );
    case "hulu":
      return (
        <span className="stv-plat-icon hulu" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <text
              x="12"
              y="14.5"
              textAnchor="middle"
              fill="#04120a"
              fontSize="7.4"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              hulu
            </text>
          </svg>
        </span>
      );
    case "apple":
      return (
        <span className="stv-plat-icon apple" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="19" height="19">
            <text
              x="12"
              y="14.6"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="7.4"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              tv+
            </text>
          </svg>
        </span>
      );
    case "paramount":
      return (
        <span className="stv-plat-icon paramount" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18">
            <path d="M5.2 16.5L12 7l6.8 9.5z" fill="#ffffff" />
            <path
              d="M7.5 11.2a5.5 5.5 0 0 1 9 0"
              fill="none"
              stroke="#dbeafe"
              strokeWidth="1.3"
              strokeDasharray="1.5 2.1"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    case "crunchyroll":
      return (
        <span className="stv-plat-icon crunchyroll" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="17" height="17">
            <circle cx="12" cy="12" r="7.5" fill="#ffffff" />
            <circle cx="13.8" cy="12.2" r="4.6" fill="#f47521" />
            <circle cx="15.2" cy="11.2" r="1.7" fill="#ffffff" />
          </svg>
        </span>
      );
    case "hidive":
      return (
        <span className="stv-plat-icon hidive" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="20" height="20">
            <text
              x="12"
              y="14.2"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="5.4"
              fontWeight="900"
              fontFamily="system-ui, sans-serif"
            >
              HIDIVE
            </text>
          </svg>
        </span>
      );
    case "bilibili":
      return (
        <span className="stv-plat-icon bilibili" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="17" height="17">
            <path d="M8 5l2.2 2.4M16 5l-2.2 2.4" stroke="#ffffff" strokeWidth="1.7" strokeLinecap="round" />
            <rect x="4.5" y="7.2" width="15" height="10.8" rx="3" fill="none" stroke="#ffffff" strokeWidth="1.8" />
            <path d="M9 11.2v2.4M15 11.2v2.4" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      );
    default:
      return null;
  }
}

export function PlatformDropdown({
  value,
  options,
  ariaLabel,
  onChange,
  onOpenChange,
}: {
  value: string;
  options: PlatformOption[];
  ariaLabel: string;
  onChange: (nextId: string) => void;
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const selected = options.find((opt) => opt.id === value) || options[0];

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !menuRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        menuRef.current,
        { y: -8, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.24, ease: "power3.out", clearProps: "transform" },
      );
      gsap.fromTo(
        menuRef.current!.querySelectorAll(".stv-platform-option"),
        { x: -6, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.22, stagger: 0.025, ease: "power2.out", clearProps: "transform" },
      );
    }, menuRef);
    return () => ctx.revert();
  }, [open]);

  useEffect(() => {
    if (prefersReducedMotion() || !labelRef.current) return;
    gsap.fromTo(
      labelRef.current,
      { y: 8, opacity: 0, filter: "blur(4px)" },
      { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.32, ease: "power3.out", clearProps: "transform,filter" },
    );
  }, [value]);

  return (
    <div ref={wrapRef} className="stv-platform-dropdown">
      <button
        type="button"
        className={`stv-platform-trigger${open ? " open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${selected.name}`}
        onClick={() => setOpen((v) => !v)}
      >
        <PlatformIcon id={selected.id} />
        <span ref={labelRef} className="stv-platform-name">
          {selected.name}
        </span>
        <span className="ms stv-platform-chev" aria-hidden="true">
          expand_more
        </span>
      </button>

      {open && (
        <div ref={menuRef} className="stv-platform-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((opt) => {
            const isSelected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`stv-platform-option${isSelected ? " on" : ""}`}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
              >
                <PlatformIcon id={opt.id} />
                <span className="stv-platform-opt-label">{opt.name}</span>
                {isSelected && (
                  <span className="ms stv-platform-check" aria-hidden="true">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StreamingNetworkShelf({
  kind,
  isSaved,
  onToggleWatchlist,
  onOpenMedia,
  onOpenAnime,
  onViewAll,
  extraHeadControls,
}: {
  kind: "movie" | "series" | "anime";
  isSaved: (id: string | number) => boolean;
  onToggleWatchlist: (payload: WatchlistItem) => void;
  onOpenMedia: (item: MediaItem) => void;
  onOpenAnime: (id: number, title: string, episodes: number) => void;
  onViewAll: () => void;
  extraHeadControls?: ReactNode;
}) {
  const [platformId, setPlatformId] = useState(kind === "anime" ? "crunchyroll" : "netflix");
  const [menuOpen, setMenuOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(() =>
    kind === "movie"
      ? getPlatformMovieFallbacks("netflix")
      : kind === "series"
        ? getPlatformSeriesFallbacks("netflix")
        : [],
  );
  const [animeItems, setAnimeItems] = useState<AnimeItem[]>(() =>
    kind === "anime" ? getPlatformAnimeFallbacks("crunchyroll") : [],
  );
  const gridWrapRef = useRef<HTMLDivElement>(null);

  const options: PlatformOption[] =
    kind === "anime"
      ? ANIME_PLATFORMS.map((p) => ({ id: p.id, name: p.name }))
      : kind === "movie"
        ? MOVIE_PLATFORMS.map((p) => ({ id: p.id, name: p.name }))
        : SERIES_PLATFORMS.map((p) => ({ id: p.id, name: p.name }));

  useEffect(() => {
    let alive = true;
    const current = platformId;
    if (kind === "anime") {
      setAnimeItems(getPlatformAnimeFallbacks(current));
      fetchPlatformAnime(current).then((res) => {
        if (alive) setAnimeItems(res);
      });
    } else if (kind === "movie") {
      setMediaItems(getPlatformMovieFallbacks(current));
      fetchPlatformMovies(current).then((res) => {
        if (alive) setMediaItems(res);
      });
    } else {
      setMediaItems(getPlatformSeriesFallbacks(current));
      fetchPlatformSeries(current).then((res) => {
        if (alive) setMediaItems(res);
      });
    }
    return () => {
      alive = false;
    };
  }, [kind, platformId]);

  useEffect(() => {
    if (prefersReducedMotion() || !gridWrapRef.current) return;
    const cards = gridWrapRef.current.querySelectorAll(".stv-card");
    if (cards.length > 0) {
      gsap.fromTo(
        cards,
        { y: 12, opacity: 0.45 },
        { y: 0, opacity: 1, duration: 0.34, stagger: 0.02, ease: "power2.out", clearProps: "transform" },
      );
    }
  }, [platformId]);

  const heading = kind === "movie" ? "Movies on" : kind === "anime" ? "Anime on" : "Series on";

  return (
    <section className={`stv-shelf stv-platform-shelf${menuOpen ? " menu-open" : ""}`}>
      <div className="stv-shelf-head">
        <div className="stv-platform-picker">
          <LucidHeading className="stv-platform-heading">
            <LucidWords text={heading} />
          </LucidHeading>
          <PlatformDropdown
            value={platformId}
            options={options}
            ariaLabel={`${heading} platform filter`}
            onChange={(nextId) => {
              if (nextId !== "all") setPlatformId(nextId);
            }}
            onOpenChange={setMenuOpen}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {extraHeadControls}
          <button type="button" className="stv-shelf-link" onClick={onViewAll}>
            <span>View all</span>
            <span className="ms" style={{ fontSize: 18 }}>
              chevron_right
            </span>
          </button>
        </div>
      </div>

      <div ref={gridWrapRef}>
        <PosterShelf
          items={kind === "anime" ? animeItems : mediaItems}
          isSaved={isSaved}
          onToggleWatchlist={onToggleWatchlist}
          onOpenMedia={onOpenMedia}
          onOpenAnime={onOpenAnime}
        />
      </div>
    </section>
  );
}
