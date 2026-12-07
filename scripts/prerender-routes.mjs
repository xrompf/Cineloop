import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const baseHtml = readFileSync(join(distDir, "index.html"), "utf8");

const BASE_ORIGIN = "https://couchloop.co.uk";

const ROUTES = [
  {
    slug: "movies",
    title: "Free Movies in English & HD Films 2026 | CouchLoop",
    desc: "Explore trending and top-rated free movies in English and global languages on CouchLoop.",
  },
  {
    slug: "series",
    title: "Free TV Series Online – Popular Shows HD | CouchLoop",
    desc: "Watch free TV series online across drama, sci-fi, crime, action, and comedy on CouchLoop.",
  },
  {
    slug: "anime",
    title: "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop",
    desc: "Stream popular subtitled and dubbed anime including Malayalam, English, and Japanese audio on CouchLoop.",
  },
  {
    slug: "best-free-movies-2026",
    title: "Best Free Movies Website 2026 – Watch HD Films | CouchLoop",
    desc: "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast mirrors.",
  },
  {
    slug: "free-movies-in-english",
    title: "Free Movies in English – Watch Full HD Films Online | CouchLoop",
    desc: "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant subtitles, and zero sign-up required.",
  },
  {
    slug: "free-anime-malayalam",
    title: "Free Anime Malayalam – Watch Sub & Dub Anime HD | CouchLoop",
    desc: "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server and episode switching.",
  },
  {
    slug: "watch-anime-sub-dub",
    title: "Watch Free Anime Sub & Dub Online in 2026 | CouchLoop",
    desc: "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
  },
  {
    slug: "free-tv-series-online",
    title: "Free TV Series Online – Watch HD Shows & Episodes | CouchLoop",
    desc: "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles on CouchLoop.",
  },
  {
    slug: "hindi-dubbed-movies",
    title: "Hindi & Malayalam Multi-Audio Free Movies HD | CouchLoop",
    desc: "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support on CouchLoop.",
  },
  {
    slug: "community-chat",
    title: "Community Chat – Live Rooms & Profiles | CouchLoop",
    desc: "Join real-time community channels, reply to threads, and connect with members on CouchLoop.",
  },
  {
    slug: "list",
    title: "My Watchlist – Saved Movies & Anime | CouchLoop",
    desc: "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.",
  },
  {
    slug: "search",
    title: "Search Free Movies, Series & Anime | CouchLoop",
    desc: "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.",
  },
  {
    slug: "dmca",
    title: "DMCA / Copyright Removal | CouchLoop",
    desc: "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.",
  },
  {
    slug: "terms",
    title: "Terms of Service | CouchLoop",
    desc: "Review the Terms of Service governing use of CouchLoop.",
  },
  {
    slug: "privacy",
    title: "Privacy Policy | CouchLoop",
    desc: "Learn how CouchLoop handles local preferences, community chat data, and external links.",
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const route of ROUTES) {
  const canonicalUrl = `${BASE_ORIGIN}/${route.slug}`;
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${esc(route.desc)}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${esc(route.title)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${esc(route.desc)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${esc(route.title)}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${esc(route.desc)}" />`,
    );

  const routeDir = join(distDir, route.slug);
  mkdirSync(routeDir, { recursive: true });
  writeFileSync(join(routeDir, "index.html"), html, "utf8");
  writeFileSync(join(distDir, `${route.slug}.html`), html, "utf8");
}

console.log(`Generated ${ROUTES.length} separate static route pages in dist/`);
