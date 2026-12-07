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
    desc: "Watch trending and top-rated free movies online in HD in English and global languages on CouchLoop with fast servers and zero sign-up.",
    keywords: "free movies online, watch movies online free, free movies in English, 1080p HD movies, fmovies alternative, shuttletv alternative, CouchLoop",
  },
  {
    slug: "series",
    title: "Free TV Series Online – Popular Shows HD | CouchLoop",
    desc: "Watch free TV series online in HD across drama, sci-fi, crime, action, and comedy with instant season and episode switching on CouchLoop.",
    keywords: "free TV series online, watch TV shows free HD, stream full seasons online, Netflix Prime Disney series free, CouchLoop",
  },
  {
    slug: "anime",
    title: "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop",
    desc: "Watch anime online free in HD with Sub & Dub, Malayalam subtitles, English audio, and daily catalog updates on CouchLoop.",
    keywords: "watch anime online free, free anime Malayalam, anime sub and dub, aniwaves alternative, aniwave HD anime, CouchLoop",
  },
  {
    slug: "watch-movies-online-free",
    title: "Watch Movies Online Free HD – No Sign-Up | CouchLoop",
    desc: "Watch all your favorite movies and TV shows online for free in Full HD on CouchLoop. No sign-up required, fast servers, and multi-subtitle support.",
    keywords: "watch movies online free, free movies online, watch full movies online free, 1080p free movies, stream movies no sign up, fmovies, shuttletv, CouchLoop",
  },
  {
    slug: "watch-anime-online-free",
    title: "Watch Anime Online Free HD Sub & Dub | CouchLoop",
    desc: "Watch anime online free in HD with sub & dub on CouchLoop. Fast streaming servers, clean interface, no sign-up required, and daily catalog updates.",
    keywords: "watch anime online free, free anime sub and dub, aniwaves, aniwave, watch anime HD, anime streaming no ads, free anime Malayalam, CouchLoop anime",
  },
  {
    slug: "best-free-movies-2026",
    title: "Best Free Movies Website 2026 – Watch HD Films | CouchLoop",
    desc: "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast streaming mirrors.",
    keywords: "best free movies website 2026, free movies 2026, watch movies online free HD, free movies in English, fmoviesto3, shuttletv.pk, CouchLoop",
  },
  {
    slug: "free-movies-in-english",
    title: "Free Movies in English – Watch Full HD Films | CouchLoop",
    desc: "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant subtitles, and zero sign-up required.",
    keywords: "free movies in English, watch English movies free online, HD English movies 2026, free streaming movies, watch movies without registration, CouchLoop",
  },
  {
    slug: "free-anime-malayalam",
    title: "Free Anime Malayalam – Watch Sub & Dub Anime | CouchLoop",
    desc: "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server and episode switching.",
    keywords: "free anime Malayalam, Malayalam anime sub dub, watch anime free in Malayalam, anime streaming 2026, Malayalam subtitles anime, CouchLoop anime",
  },
  {
    slug: "watch-anime-sub-dub",
    title: "Watch Free Anime Sub & Dub Online in 2026 | CouchLoop",
    desc: "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
    keywords: "watch anime free sub dub, free anime streaming 2026, free anime Malayalam, dubbed anime online, Japanese subbed anime, CouchLoop",
  },
  {
    slug: "free-tv-series-online",
    title: "Free TV Series Online – Watch HD Shows & Seasons | CouchLoop",
    desc: "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles and fast episode switching on CouchLoop.",
    keywords: "free TV series online, watch TV shows free 2026, stream series HD English Malayalam Hindi, binge full seasons free, CouchLoop series",
  },
  {
    slug: "fmovies-alternative-2026",
    title: "FMovies Alternative 2026 – Stream Free HD Movies | CouchLoop",
    desc: "Looking for a reliable FMovies alternative in 2026? Stream thousands of free HD movies and TV shows online with fast mirrors on CouchLoop.",
    keywords: "fmovies alternative, fmoviesto3 alternative, sites like fmovies 2026, watch movies online free HD, free movie streaming site, CouchLoop",
  },
  {
    slug: "aniwaves-alternative",
    title: "AniWaves Alternative – Watch Free Anime Sub & Dub | CouchLoop",
    desc: "Stream subbed and dubbed anime episodes in HD on CouchLoop, a fast AniWaves alternative with zero sign-up and multi-language subtitle matching.",
    keywords: "aniwaves alternative, aniwaves.tv alternative, aniwave alternative 2026, watch anime online free sub dub, free HD anime streaming, CouchLoop",
  },
  {
    slug: "shuttletv-alternative",
    title: "ShuttleTV Alternative – Free Movies & Series HD | CouchLoop",
    desc: "Discover CouchLoop, a fast ShuttleTV alternative to watch trending movies, TV shows, and anime online free in HD with zero registration.",
    keywords: "shuttletv alternative, shuttletv.pk alternative, stream movies and TV shows free, watch trending series HD, zero registration movie site, CouchLoop",
  },
  {
    slug: "hindi-dubbed-movies",
    title: "Hindi & Malayalam Multi-Audio Free Movies HD | CouchLoop",
    desc: "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support and multi-subtitle matching on CouchLoop.",
    keywords: "Hindi dubbed movies free, Malayalam movies online, free anime Malayalam, multi language movies 2026, Tamil Telugu dubbed movies, CouchLoop",
  },
  {
    slug: "malayalam-sub-dub-movies",
    title: "Malayalam Sub & Multi-Language Movies HD | CouchLoop",
    desc: "Stream popular movies and series with Malayalam subtitles, multi-audio mirrors, and fast HD servers on CouchLoop without registration.",
    keywords: "Malayalam subtitle movies, watch movies with Malayalam subtitles, free anime Malayalam, Tamil Telugu Hindi English movies, CouchLoop",
  },
  {
    slug: "community-chat",
    title: "Community Chat – Live Rooms & Profiles | CouchLoop",
    desc: "Join real-time community channels, reply to threads, and connect with members on CouchLoop.",
    keywords: "CouchLoop community chat, movie anime discussion rooms, live chat channels",
  },
  {
    slug: "list",
    title: "My Watchlist – Saved Movies & Anime | CouchLoop",
    desc: "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.",
    keywords: "CouchLoop watchlist, saved movies list, anime watchlist",
  },
  {
    slug: "search",
    title: "Search Free Movies, Series & Anime | CouchLoop",
    desc: "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.",
    keywords: "search free movies, search anime sub dub, search TV shows online, CouchLoop search",
  },
  {
    slug: "dmca",
    title: "DMCA / Copyright Removal | CouchLoop",
    desc: "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.",
    keywords: "CouchLoop DMCA, copyright removal",
  },
  {
    slug: "terms",
    title: "Terms of Service | CouchLoop",
    desc: "Review the Terms of Service governing use of CouchLoop.",
    keywords: "CouchLoop terms of service",
  },
  {
    slug: "privacy",
    title: "Privacy Policy | CouchLoop",
    desc: "Learn how CouchLoop handles local preferences, community chat data, and external links.",
    keywords: "CouchLoop privacy policy",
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
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${esc(route.keywords)}" />`,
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
