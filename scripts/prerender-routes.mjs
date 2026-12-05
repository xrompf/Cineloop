import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const baseHtml = readFileSync(join(distDir, "index.html"), "utf8");

const BASE_ORIGIN = "https://ais-pre-ecwrb2utt5vnd6wee3sdbh-323283199285.europe-west2.run.app";

const ROUTES = [
  {
    slug: "movies",
    label: "Movies",
    title: "Free Movies in English & HD Films 2026 | CouchLoop",
    desc: "Explore trending and top-rated free movies in English and global languages on CouchLoop.",
    keywords: "free movies in English, best free movies website 2026, watch movies HD, CouchLoop",
  },
  {
    slug: "series",
    label: "TV Series",
    title: "Free TV Series Online – Popular Shows HD | CouchLoop",
    desc: "Watch free TV series online across drama, sci-fi, crime, action, and comedy on CouchLoop.",
    keywords: "free TV series online, watch TV shows free 2026, HD series streaming, CouchLoop",
  },
  {
    slug: "anime",
    label: "Anime",
    title: "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop",
    desc: "Stream popular subtitled and dubbed anime including Malayalam, English, and Japanese audio on CouchLoop.",
    keywords: "free anime Malayalam, anime sub dub streaming, watch anime online free 2026, CouchLoop",
  },
  {
    slug: "best-free-movies-2026",
    label: "Best Free Movies Website 2026",
    title: "Best Free Movies Website 2026 – Watch HD Films | CouchLoop",
    desc: "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast mirrors.",
    keywords: "best free movies website 2026, free movies 2026, free movies in English, CouchLoop",
  },
  {
    slug: "free-movies-in-english",
    label: "Free Movies in English",
    title: "Free Movies in English – Watch Full HD Films Online | CouchLoop",
    desc: "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant subtitles, and zero sign-up required.",
    keywords: "free movies in English, watch English movies free online, HD English films 2026, CouchLoop",
  },
  {
    slug: "free-anime-malayalam",
    label: "Free Anime Malayalam",
    title: "Free Anime Malayalam – Watch Sub & Dub Anime HD | CouchLoop",
    desc: "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server and episode switching.",
    keywords: "free anime Malayalam, Malayalam anime sub dub, watch anime free Malayalam, CouchLoop",
  },
  {
    slug: "watch-anime-sub-dub",
    label: "Watch Anime Sub & Dub",
    title: "Watch Free Anime Sub & Dub Online in 2026 | CouchLoop",
    desc: "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
    keywords: "watch anime free sub dub, free anime streaming 2026, free anime Malayalam, CouchLoop",
  },
  {
    slug: "free-tv-series-online",
    label: "Free TV Series Online",
    title: "Free TV Series Online – Watch HD Shows & Episodes | CouchLoop",
    desc: "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles on CouchLoop.",
    keywords: "free TV series online, watch TV shows free 2026, stream series HD, CouchLoop",
  },
  {
    slug: "hindi-dubbed-movies",
    label: "Hindi & Malayalam Multi-Audio Movies",
    title: "Hindi & Malayalam Multi-Audio Free Movies HD | CouchLoop",
    desc: "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support on CouchLoop.",
    keywords: "Hindi dubbed movies free, Malayalam movies online, free anime Malayalam, CouchLoop",
  },
  {
    slug: "community-chat",
    label: "Community Chat",
    title: "Community Chat – Live Rooms & Profiles | CouchLoop",
    desc: "Join real-time community channels, reply to threads, and connect with members on CouchLoop.",
    keywords: "CouchLoop community chat, anime chat rooms, movie discussion",
  },
  {
    slug: "list",
    label: "Watchlist",
    title: "My Watchlist – Saved Movies & Anime | CouchLoop",
    desc: "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.",
    keywords: "CouchLoop watchlist, saved movies anime list",
  },
  {
    slug: "search",
    label: "Search",
    title: "Search Free Movies, Series & Anime | CouchLoop",
    desc: "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.",
    keywords: "search free movies, search free anime Malayalam, search TV series, CouchLoop",
  },
  {
    slug: "dmca",
    label: "DMCA / Copyright Removal",
    title: "DMCA / Copyright Removal | CouchLoop",
    desc: "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.",
    keywords: "CouchLoop DMCA, third party content disclaimer",
  },
  {
    slug: "terms",
    label: "Terms of Service",
    title: "Terms of Service | CouchLoop",
    desc: "Review the Terms of Service governing use of CouchLoop.",
    keywords: "CouchLoop terms of service",
  },
  {
    slug: "privacy",
    label: "Privacy Policy",
    title: "Privacy Policy | CouchLoop",
    desc: "Learn how CouchLoop handles local preferences, community chat data, and external links.",
    keywords: "CouchLoop privacy policy",
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const route of ROUTES) {
  const canonicalUrl = `${BASE_ORIGIN}/${route.slug}`;
  const breadcrumbLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: route.label, item: canonicalUrl },
    ],
  });

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(
      /<meta\b[^>]*\bname="description"[^>]*>/,
      `<meta name="description" content="${esc(route.desc)}" />`,
    )
    .replace(
      /<meta\b[^>]*\bname="keywords"[^>]*>/,
      `<meta name="keywords" content="${esc(route.keywords)}" />`,
    )
    .replace(
      /<link\b[^>]*\brel="canonical"[^>]*>/,
      `<link rel="canonical" href="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:url"[^>]*>/,
      `<meta property="og:url" content="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:title"[^>]*>/,
      `<meta property="og:title" content="${esc(route.title)}" />`,
    )
    .replace(
      /<meta\b[^>]*\bproperty="og:description"[^>]*>/,
      `<meta property="og:description" content="${esc(route.desc)}" />`,
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:title"[^>]*>/,
      `<meta name="twitter:title" content="${esc(route.title)}" />`,
    )
    .replace(
      /<meta\b[^>]*\bname="twitter:description"[^>]*>/,
      `<meta name="twitter:description" content="${esc(route.desc)}" />`,
    );

  const extraHead = `    <script type="application/ld+json">${breadcrumbLd}</script>\n  </head>`;
  html = html.replace("  </head>", extraHead);

  const routeDir = join(distDir, route.slug);
  mkdirSync(routeDir, { recursive: true });
  writeFileSync(join(routeDir, "index.html"), html, "utf8");
  writeFileSync(join(distDir, `${route.slug}.html`), html, "utf8");
}

console.log(`Generated ${ROUTES.length} separate static route pages in dist/`);
