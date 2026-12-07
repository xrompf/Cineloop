import type { MouseEvent } from "react";
import { LucidWords } from "./lucidMotion";
import content from "./mornye-content.json";
import { SEO_ROUTES } from "./seoRoutes";

export function MornyeFooter({ onNavigate }: { onNavigate: (path: string) => void }) {
  const go = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <symbol id="sf-logo" viewBox="0 0 100 100">
            <path fill="currentColor" d={content.shapes.cookie9} />
          </symbol>
        </defs>
      </svg>

      <footer>
        <div className="wrap foot">
          <div className="about">
            <a className="brand" href="/" onClick={(e) => go(e, "/")}>
              <svg className="logo" viewBox="0 0 100 100" aria-hidden="true">
                <use href="#sf-logo" />
              </svg>
              <b>CouchLoop</b>
            </a>
            <div className="foot-disclaimer">
              <span className="kicker">Disclaimer</span>
              <h3>Third-Party Content Disclaimer</h3>
              <p>
                CouchLoop does not host, upload, or store any media files, video streams, or copyrighted material on its
                own servers. Any media content available through the website is accessed from third-party servers, APIs,
                or external sources. We do not control the underlying media files or the infrastructure where they are
                hosted. Copyright holders seeking removal of the original media files should contact the relevant
                third-party hosting provider responsible for serving that content. We can manage the links and
                listings displayed on our own website and, upon receiving a relevant notification through the official
                process, may disable or remove the corresponding links from our pages where appropriate.
              </p>
            </div>
          </div>

          <div>
            <h4>Explore</h4>
            <ul>
              <li>
                <a href="/" onClick={(e) => go(e, "/")}>
                  Home
                </a>
              </li>
              <li>
                <a href="/movies" onClick={(e) => go(e, "/movies")}>
                  Movies
                </a>
              </li>
              <li>
                <a href="/series" onClick={(e) => go(e, "/series")}>
                  Series
                </a>
              </li>
              <li>
                <a href="/anime" onClick={(e) => go(e, "/anime")}>
                  Anime
                </a>
              </li>
              <li>
                <a href="/community-chat" onClick={(e) => go(e, "/community-chat")}>
                  Chat
                </a>
              </li>
              <li>
                <a href="/list" onClick={(e) => go(e, "/list")}>
                  List
                </a>
              </li>
              <li>
                <a href="/search" onClick={(e) => go(e, "/search")}>
                  Search
                </a>
              </li>
              <li>
                <a href="/promo" onClick={(e) => go(e, "/promo")}>
                  Video Ad
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" target="_blank" rel="noopener">
                  Sitemap
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4>Popular Guides</h4>
            <ul className="foot-seo-links">
              {SEO_ROUTES.map((route) => (
                <li key={route.path}>
                  <a href={route.path} onClick={(e) => go(e, route.path)}>
                    {route.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="wrap legal">
          <span>© 2026 CouchLoop. All rights reserved.</span>
          <nav className="legal-links" aria-label="Legal">
            <a href="/dmca" onClick={(e) => go(e, "/dmca")}>
              DMCA / Copyright Removal
            </a>
            <a href="/terms" onClick={(e) => go(e, "/terms")}>
              Terms of Service
            </a>
            <a href="/privacy" onClick={(e) => go(e, "/privacy")}>
              Privacy Policy
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function PromoAdView({ onBackHome }: { onBackHome: () => void }) {
  return (
    <section className="stv-legal-page" style={{ maxWidth: 960 }} aria-label="CouchLoop Promo Video Ad">
      <div className="stv-legal-head">
        <div>
          <span className="kicker">Promo Video Ad</span>
          <h1 style={{ margin: "6px 0 0", fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.15 }}>
            <LucidWords text="CouchLoop Launch Ad (16s HD)" swap />
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href="/couchloop-ad.mp4" download="couchloop-ad.mp4" className="btn filled" style={{ textDecoration: "none" }}>
            <span className="ms">download</span>
            <span>Download MP4</span>
          </a>
          <button type="button" className="btn tonal" onClick={onBackHome}>
            <span className="ms">arrow_back</span>
            <span>Back to Home</span>
          </button>
        </div>
      </div>

      <div
        className="stv-legal-card"
        style={{
          padding: 14,
          overflow: "hidden",
        }}
      >
        <video
          src="/couchloop-ad.mp4"
          controls
          autoPlay
          loop
          playsInline
          style={{
            width: "100%",
            aspectRatio: "16 / 9",
            borderRadius: 18,
            display: "block",
            background: "#09070d",
          }}
        />
      </div>
    </section>
  );
}

export function LegalView({
  kind,
  onBackHome,
  onNavigate,
}: {
  kind: "dmca" | "terms" | "privacy";
  onBackHome: () => void;
  onNavigate: (path: string) => void;
}) {
  const go = (e: MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="stv-legal-page" aria-label="Legal information">
      <div className="stv-legal-head">
        <span className="kicker">CouchLoop Legal</span>
        <button type="button" className="btn tonal" onClick={onBackHome}>
          <span className="ms">arrow_back</span>
          <span>Back to Home</span>
        </button>
      </div>

      {kind === "dmca" ? (
        <article className="prose stv-legal-card">
          <h1 key="dmca-h1">
            <LucidWords text="DMCA / Copyright Removal" swap />
          </h1>
          <p>
            CouchLoop does not host, upload, or store any media files, video streams, or copyrighted material on its own
            servers. Any media content available through the website is accessed from third-party servers, APIs, or
            external sources.
          </p>
          <h2>Third-Party Hosting</h2>
          <p>
            We do not control the underlying media files or the infrastructure where they are hosted. Copyright holders
            seeking removal of the original media files should contact the relevant third-party hosting provider
            responsible for serving that content.
          </p>
          <h2>Link &amp; Listing Removal</h2>
          <p>
            We can manage the links and listings displayed on our own website and, upon receiving a relevant notification
            through the official process, may disable or remove the corresponding links from our pages where appropriate.
            Please include the exact title name, external reference ID, proof of copyright ownership or authorization,
            and your contact information.
          </p>
        </article>
      ) : kind === "terms" ? (
        <article className="prose stv-legal-card">
          <h1 key="terms-h1">
            <LucidWords text="Terms of Service" swap />
          </h1>
          <p>
            By accessing CouchLoop, you agree to use the website, catalog browser, and community chat features
            responsibly and in accordance with applicable laws.
          </p>
          <h2>Third-Party Sources</h2>
          <p>
            CouchLoop aggregates metadata from public catalog APIs and provides links to external third-party stream
            mirrors. Availability, subtitles, and playback quality depend on those independent third-party providers.
          </p>
          <h2>Community Chat Conduct</h2>
          <p>
            Members participating in CouchLoop Community Chat must refrain from posting spam, abusive content, or
            unauthorized personal data. Accounts violating community standards may be restricted.
          </p>
        </article>
      ) : (
        <article className="prose stv-legal-card">
          <h1 key="privacy-h1">
            <LucidWords text="Privacy Policy" swap />
          </h1>
          <p>
            CouchLoop minimizes data collection. Theme preferences, seed colors, and your personal Watchlist are stored
            locally in your browser via localStorage.
          </p>
          <h2>Community Chat Data</h2>
          <p>
            If you choose to register for Community Chat, your chosen username, email, and messages are stored with the
            chat authentication and database provider solely to deliver real-time chat functionality.
          </p>
          <h2>External APIs &amp; Embedded Mirrors</h2>
          <p>
            When you stream media or browse metadata, your browser connects directly to third-party metadata APIs and
            selected stream mirror providers, which operate under their own respective privacy policies.
          </p>
        </article>
      )}

      <nav className="stv-legal-crosslinks" aria-label="Browse CouchLoop">
        <a href="/movies" onClick={(e) => go(e, "/movies")}>
          Browse Movies
        </a>
        <a href="/series" onClick={(e) => go(e, "/series")}>
          Browse TV Series
        </a>
        <a href="/anime" onClick={(e) => go(e, "/anime")}>
          Browse Anime
        </a>
        <a href="/free-anime-malayalam" onClick={(e) => go(e, "/free-anime-malayalam")}>
          Free Anime Malayalam
        </a>
        <a href="/free-movies-in-english" onClick={(e) => go(e, "/free-movies-in-english")}>
          Free Movies in English
        </a>
        <a href="/best-free-movies-2026" onClick={(e) => go(e, "/best-free-movies-2026")}>
          Best Free Movies 2026
        </a>
      </nav>
    </section>
  );
}
