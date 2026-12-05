import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../app/ui";
import { safeImageUrl } from "../catalog";
import type { HeroSpotlight } from "../types";

interface HeroBillboardProps {
  pool: HeroSpotlight[];
  spotlightIndex: number;
  onSelectIndex: (index: number) => void;
  isSaved: (id: string | number) => boolean;
  onToggleWatchlist: (item: HeroSpotlight["raw"]) => void;
}

export function HeroBillboard({
  pool,
  spotlightIndex,
  onSelectIndex,
  isSaved,
  onToggleWatchlist,
}: HeroBillboardProps) {
  const item = pool.length > 0 ? pool[spotlightIndex % pool.length] : null;
  const [imgSrc, setImgSrc] = useState("");
  const [imgHidden, setImgHidden] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  const rootRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!item) return;
    setImgSrc(safeImageUrl(item.backdrop || item.poster));
    setImgHidden(false);
  }, [item]);

  useEffect(() => {
    setInfoOpen(false);
  }, [spotlightIndex]);

  useEffect(() => {
    if (!infoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInfoOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [infoOpen]);

  useEffect(() => {
    if (!item || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.07, opacity: 0.45 },
          { scale: 1, opacity: 1, duration: 0.9, ease: "power3.out" },
        );
      }

      const tl = gsap.timeline();
      const words = bodyRef.current?.querySelectorAll(".stv-word");
      if (words && words.length > 0) {
        tl.fromTo(
          words,
          { yPercent: 118, opacity: 0, rotateX: -18 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.65,
            stagger: 0.055,
            ease: "power4.out",
            clearProps: "transform",
          },
          0,
        );
      }

      tl.fromTo(
        ".stv-featured-meta",
        { y: 12, opacity: 0, letterSpacing: "0.08em" },
        {
          y: 0,
          opacity: 1,
          letterSpacing: "0em",
          duration: 0.48,
          ease: "power3.out",
          clearProps: "transform,letterSpacing",
        },
        0.16,
      )
        .fromTo(
          ".stv-featured-desc",
          { y: 14, opacity: 0, filter: "blur(6px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.52,
            ease: "power2.out",
            clearProps: "transform,filter",
          },
          0.22,
        )
        .fromTo(
          [".stv-featured-actions", ".stv-featured-dots"],
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.44,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.28,
        );
    }, rootRef);

    return () => ctx.revert();
  }, [spotlightIndex, item?.title]);

  if (!item) return null;

  const saved = isSaved(item.raw.id);
  const titleWords = item.title.split(/\s+/).filter(Boolean);

  return (
    <>
      <section ref={rootRef} className="stv-featured stv-featured-hero" aria-label="Featured pick">
        {!imgHidden && imgSrc && (
          <img
            ref={bgRef}
            className="stv-featured-bg"
            src={imgSrc}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => {
              const fallbackPoster = safeImageUrl(item.poster);
              if (fallbackPoster && imgSrc !== fallbackPoster) {
                setImgSrc(fallbackPoster);
              } else {
                setImgHidden(true);
              }
            }}
          />
        )}
        <div className="stv-featured-scrim" />
        <div ref={bodyRef} className="stv-featured-body">
          <h1 className="stv-featured-title" aria-label={item.title}>
            {titleWords.map((word, idx) => (
              <span key={`${idx}-${word}`}>
                <span className="stv-word-mask" aria-hidden="true">
                  <span className="stv-word">{word}</span>
                </span>
                {idx < titleWords.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <div className="stv-featured-meta">{item.meta}</div>
          <p className="stv-featured-desc">
            {item.summary || "Stream in HD across multiple servers with instant episode and language switching."}
          </p>
          <div className="stv-featured-actions">
            <button type="button" className="stv-hero-play" onClick={item.onPlay}>
              <span className="ms fill">play_arrow</span>
              <span>Play</span>
            </button>
            <button type="button" className="stv-hero-info" onClick={() => setInfoOpen(true)}>
              <span className="ms">info</span>
              <span>More info</span>
            </button>
            <button
              type="button"
              className={`stv-hero-add${saved ? " saved" : ""}`}
              aria-label={saved ? "Remove from list" : "Save to list"}
              title={saved ? "Saved to list" : "Add to list"}
              onClick={() => onToggleWatchlist(item.raw)}
            >
              <span className="ms">{saved ? "check" : "add"}</span>
            </button>
          </div>
          <div className="stv-featured-dots" role="tablist" aria-label="Featured slides">
            {pool.slice(0, 5).map((_, i) => (
              <button
                key={i}
                type="button"
                className={`stv-featured-dot${i === spotlightIndex % Math.min(pool.length, 5) ? " active" : ""}`}
                aria-label={`Spotlight ${i + 1}`}
                onClick={() => onSelectIndex(i)}
              />
            ))}
          </div>
        </div>
      </section>

      {infoOpen && (
        <div className="scrim" role="dialog" aria-modal="true" aria-label={item.title} onClick={() => setInfoOpen(false)}>
          <div className="dialog stv-hero-modal" onClick={(e) => e.stopPropagation()}>
            <div className="stv-hero-modal-head">
              <div>
                <span className="kicker">Featured title</span>
                <h2>{item.title}</h2>
                <div className="stv-hero-modal-meta">{item.meta}</div>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close"
                onClick={() => setInfoOpen(false)}
              >
                <span className="ms">close</span>
              </button>
            </div>
            <p className="stv-hero-modal-desc">
              {item.summary || "Stream in HD across multiple servers with instant episode and multi-language subtitle support."}
            </p>
            <div className="stv-hero-modal-actions">
              <button
                type="button"
                className="btn filled"
                onClick={() => {
                  setInfoOpen(false);
                  item.onPlay();
                }}
              >
                <span className="ms fill">play_arrow</span>
                <span>Watch now</span>
              </button>
              <button
                type="button"
                className="btn tonal"
                onClick={() => onToggleWatchlist(item.raw)}
              >
                <span className="ms">{saved ? "check" : "add"}</span>
                <span>{saved ? "Saved to list" : "Add to list"}</span>
              </button>
              <button
                type="button"
                className="btn outlined"
                onClick={() => {
                  onSelectIndex((spotlightIndex + 1) % Math.min(pool.length, 5));
                  setInfoOpen(false);
                }}
              >
                <span className="ms">skip_next</span>
                <span>Next spotlight</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
