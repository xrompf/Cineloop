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
    heading: "Free Movies in English & HD Films 2026",
    title: "Free Movies in English & HD Films 2026 | CouchLoop",
    desc: "Watch trending and top-rated free movies online in HD organized by popularity and updated daily—zero ads and no registration on CouchLoop.",
    keywords: "free movies online, watch movies online free, free movies in English, 1080p HD movies, fmovies, fmoviesis, fmovies free, 123movies, putlocker, hdtoday, gomovies, Free - All movies list, shuttletv alternative, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Can I watch free movies in HD without creating an account?", a: "Yes. Pick any movie to start streaming immediately across fast backup mirrors with zero sign-up." },
    ],
  },
  {
    slug: "series",
    heading: "Free TV Series Online – Popular Shows HD",
    title: "Free TV Series Online – Popular Shows HD | CouchLoop",
    desc: "Watch free TV series online in HD across drama, sci-fi, crime, action, and comedy with instant season and episode switching on CouchLoop.",
    keywords: "free TV series online, watch TV shows free HD, cineby alternative, watchseries alternative, fmovies tv series, stream full seasons online, Netflix Prime Disney series free, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Are full TV seasons and multi-language subtitles supported?", a: "Yes. Every TV show features interactive season/episode selection and OpenSubtitles language filtering." },
    ],
  },
  {
    slug: "anime",
    heading: "Free Anime Malayalam, Sub & Dub Streaming",
    title: "Free Anime Malayalam, Sub & Dub Streaming | CouchLoop",
    desc: "Watch anime online free in HD with English Sub & Dub, Malayalam subtitles, smooth playback, and daily episode updates on CouchLoop—no account required.",
    keywords: "watch anime online free, hianime alternative, hianimes.se, hianime.ba, aniwatch, aniwatchtv, animeback, tsukuyomi, 9anime alternative, free anime Malayalam, anime sub and dub, aniwaves alternative, aniwave HD anime, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Can I toggle between Japanese Sub and English Dub anime?", a: "Yes. Inside the CouchLoop anime player, switch between Sub and Dub tabs with fast episode navigation." },
    ],
  },
  {
    slug: "watch-movies-online-free",
    heading: "Watch Movies Online Free HD",
    title: "Watch Movies Online Free HD – No Sign-Up | CouchLoop",
    desc: "Watch free movies online in HD with zero ads and no registration. Stream 10,000+ movies & TV series organized by popularity and updated daily on CouchLoop.",
    keywords: "watch movies online free, free movies online, watch full movies online free, 1080p free movies, stream movies no sign up, fmovies, fmovies free, fmovies hd, fmoviesis, 123movies, putlocker, putlockers, hdtoday, gomovies, Free - All movies list, shuttletv, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "How do I watch full movies online free in 1080p HD on CouchLoop?", a: "Click any movie poster to launch the player workspace, pick your preferred HD server mirror, and toggle subtitles in English, Malayalam, Hindi, or 40+ other languages." },
      { q: "Do I need an account or subscription to stream free movies?", a: "No account, credit card, or sign-up is needed. Your Watchlist and theme preferences stay saved locally on your device." },
    ],
  },
  {
    slug: "watch-anime-online-free",
    heading: "Watch Anime Online Free (Sub & Dub)",
    title: "Watch Anime Online Free HD Sub & Dub | CouchLoop",
    desc: "Stream thousands of anime series and movies for free in HD quality. Watch English Sub & Dub anime online with smooth playback, daily updates, and zero registration.",
    keywords: "watch anime online free, free anime streaming online, anime free, sub dub anime, free anime sub and dub, hianime, hianimes.se, hianime.ba, aniwatch, aniwatchtv, animeback, tsukuyomi, aniwaves, aniwave, watch anime HD, anime streaming no ads, free anime Malayalam, CouchLoop anime",
    isCollection: true,
    faqs: [
      { q: "Are both English Dub and Japanese Sub anime episodes available?", a: "Yes. Switch instantly between Sub and Dub tabs inside the CouchLoop anime player and choose from multiple fast backup mirrors per episode." },
      { q: "Can I watch ongoing 2026 seasonal anime in HD?", a: "Yes. CouchLoop syncs live anime popularity and trending charts so new seasonal series and classic anime movies appear right on the Anime shelf." },
    ],
  },
  {
    slug: "hianime-alternative",
    heading: "HiAnime & 9anime Alternative – Free Anime",
    title: "HiAnime & 9anime Alternative – Free Anime | CouchLoop",
    desc: "Stream thousands of anime series and movies for free in HD on CouchLoop—the fast HiAnime, AniWatch, and 9anime alternative with English Sub & Dub and no account.",
    keywords: "hianime alternative, hianime, hianimes.se, hianime.ba, aniwatch alternative, animeback alternative, tsukuyomi alternative, 9anime alternative, gogoanime alternative, sites like hianime 2026, watch anime online free no ads, sub dub anime streaming, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Why use CouchLoop as a HiAnime or 9anime alternative?", a: "CouchLoop pairs a Material You dark interface with direct Sub/Dub switching, AniList-powered anime discovery, and instant fallback servers without cluttered popups." },
      { q: "Does CouchLoop remember my anime watchlist without creating an account?", a: "Yes. Tap the + button on any anime card to save it directly to your local browser Watchlist for one-click access anytime." },
    ],
  },
  {
    slug: "aniwatch-alternative",
    heading: "AniWatch & AnimeBack Alternative – Free SUB & DUB",
    title: "AniWatch & AnimeBack Alternative – Free SUB/DUB | CouchLoop",
    desc: "Watch free anime online SUB and DUB in HD on CouchLoop, the clean AniWatch (aniwatchtv.ws) & AnimeBack alternative with smooth playback and instant episode switching.",
    keywords: "aniwatch, aniwatchtv, aniwatchtv.ws, aniwatch official, aniwatch alternative, animeback, animeback.net, zoro.to alternative, watch free anime online SUB and DUB, free anime series and movies HD, CouchLoop anime",
    isCollection: true,
    faqs: [
      { q: "Does CouchLoop support both SUB and DUB anime like AniWatch and AnimeBack?", a: "Yes. Every anime series lets you switch between SUB and DUB inside the player with full episode selectors and multiple HD backup servers." },
      { q: "Can I watch anime movies and ongoing series without creating an account?", a: "Yes. Start watching immediately with no sign-up, and bookmark series in your local browser Watchlist." },
    ],
  },
  {
    slug: "tsukuyomi-hianime-alternative",
    heading: "Tsukuyomi & HiAnime Alternative – Trending Anime",
    title: "Tsukuyomi & HiAnime Alternative – Free Anime | CouchLoop",
    desc: "Watch anime online free and stream subbed & dubbed anime instantly on CouchLoop—explore trending anime and latest episodes like Tsukuyomi.tv and HiAnime.",
    keywords: "tsukuyomi, tsukuyomi.tv, tsukuyomi anime, hianimes.se, hianime.ba, watch anime online free, stream subbed dubbed anime instantly, trending anime latest episodes, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "How often are trending anime and latest episodes updated?", a: "CouchLoop pulls live AniList trending and popularity rankings continuously so newly airing episodes and seasonal hits stay up to date." },
    ],
  },
  {
    slug: "watch-movies-no-ads",
    heading: "Watch Free Movies & Anime With No Ads",
    title: "Watch Free Movies & Anime No Ads in HD | CouchLoop",
    desc: "Stream free HD movies, TV series, and anime on a fast, clean website with a Material You layout, multi-language subtitles, and zero account friction.",
    keywords: "free movie websites no ads, watch anime no ads, free streaming sites without ads 2026, ad free movie website, clean movie streaming layout, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "What makes CouchLoop cleaner than typical free movie sites?", a: "CouchLoop removes cluttered banner grids and confusing fake download links, organizing trending movies, series, and anime into one responsive Material You interface." },
      { q: "Can I filter streams by audio and subtitle language?", a: "Yes. Use the Filter by Language selector inside the player workspace to prioritize English, Malayalam, Hindi, Spanish, Japanese, and other language mirrors." },
    ],
  },
  {
    slug: "best-free-movies-2026",
    heading: "Best Free Movies Website 2026",
    title: "Best Free Movies Website 2026 – HD Films | CouchLoop",
    desc: "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast streaming mirrors with no sign-up.",
    keywords: "best free movies website 2026, free movies 2026, watch movies online free HD, free movies in English, fmoviesto3, shuttletv.pk, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "How does CouchLoop find trending 2026 movies and top-rated classics?", a: "CouchLoop indexes top-rated and trending catalogs automatically by genre, release year, and viewer ratings so you can browse 2026 hits alongside all-time favorites." },
      { q: "Which genres can I filter on the 2026 Movies browser?", a: "Filter instantly across Action, Sci-Fi, Thriller, Comedy, Horror, Drama, Romance, Animation, Documentary, and Crime." },
    ],
  },
  {
    slug: "free-movies-in-english",
    heading: "Free Movies in English",
    title: "Free Movies in English – Watch HD Films | CouchLoop",
    desc: "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant closed captions, and zero sign-up required.",
    keywords: "free movies in English, watch English movies free online, HD English movies 2026, free streaming movies, watch movies without registration, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Are English subtitles included for free English movies?", a: "Yes. CouchLoop integrates multi-language subtitle tracks including English SDH alongside fast HD server mirrors." },
    ],
  },
  {
    slug: "free-anime-malayalam",
    heading: "Free Anime Malayalam & Multi-Language",
    title: "Free Anime Malayalam – Watch Sub & Dub | CouchLoop",
    desc: "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server switching and zero registration.",
    keywords: "free anime Malayalam, Malayalam anime sub dub, watch anime free in Malayalam, anime streaming 2026, Malayalam subtitles anime, CouchLoop anime",
    isCollection: true,
    faqs: [
      { q: "How do I find Malayalam subtitles or regional language anime mirrors?", a: "Open any anime title and select Malayalam in the player's Filter by Language bar to highlight compatible mirrors and subtitle tracks." },
    ],
  },
  {
    slug: "watch-anime-sub-dub",
    heading: "Watch Free Anime Sub & Dub",
    title: "Watch Free Anime Sub & Dub Online 2026 | CouchLoop",
    desc: "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
    keywords: "watch anime free sub dub, free anime streaming 2026, free anime Malayalam, dubbed anime online, Japanese subbed anime, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Can I watch anime movies as well as multi-season anime series?", a: "Yes. Use the Anime Movie and Anime Series filter pills in the Anime catalog to jump directly to theatrical films or multi-episode series." },
    ],
  },
  {
    slug: "free-tv-series-online",
    heading: "Free TV Series Online",
    title: "Free TV Series Online – HD Shows & Seasons | CouchLoop",
    desc: "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles and fast episode switching on CouchLoop.",
    keywords: "free TV series online, watch TV shows free 2026, stream series HD English Malayalam Hindi, binge full seasons free, CouchLoop series",
    isCollection: true,
    faqs: [
      { q: "Can I switch between seasons and individual episodes inside the player?", a: "Yes. Every TV series opens with a full interactive season selector and episode list so you can jump to any episode in one click." },
    ],
  },
  {
    slug: "123movies-soap2day-alternative",
    heading: "123Movies & Soap2Day Alternative 2026",
    title: "123Movies & Soap2Day Alternative 2026 | CouchLoop",
    desc: "Searching for a safe, working 123Movies or Soap2Day alternative in 2026? Stream HD movies, series, and anime free on CouchLoop with no sign-up.",
    keywords: "123movies alternative, soap2day alternative, sites like soap2day 2026, sites like 123movies, watch movies online free HD, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Is CouchLoop better than old 123Movies or Soap2Day clone sites?", a: "Yes. Instead of cluttered clone pages, CouchLoop delivers a responsive Material You catalog across movies, series, and anime with customizable themes and dark mode." },
    ],
  },
  {
    slug: "cineby-watchseries-alternative",
    heading: "Cineby & WatchSeries Alternative",
    title: "Cineby & WatchSeries Alternative – HD TV | CouchLoop",
    desc: "Explore CouchLoop, a fast Cineby and WatchSeries alternative to binge HD TV shows, movies, and anime across top networks with zero registration.",
    keywords: "cineby alternative, watchseries alternative, watch series online free HD, free streaming TV shows, stream Netflix Prime shows free, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Can I filter shows by streaming network like Netflix, Max, or Prime Video?", a: "Yes. Use the Streaming Network Shelf on the homepage or the Series browser to switch directly between Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+, and Paramount+." },
    ],
  },
  {
    slug: "free-all-movies-popular",
    heading: "Free - All Movies List (Popular HD Movies)",
    title: "Free - All Movies List – Popular Free Movies | CouchLoop",
    desc: "What are the best free movies to watch right now? Browse CouchLoop's Free - All movies list organized by popularity and updated daily in HD with no sign-up.",
    keywords: "Free - All movie list, Free - All movies, movies to watch on Free - All, list of free movies, free movies organized by popularity, JustWatch free movies, watch free movies online, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "How are free movies organized on CouchLoop?", a: "Movies are organized by popularity, release year, IMDb/Cinemeta rating, and genre, and updated daily so you never miss trending releases." },
    ],
  },
  {
    slug: "fmovies-alternative-2026",
    heading: "FMovies Alternative 2026 – Free HD Cinema",
    title: "FMovies Alternative 2026 – Free HD Movies | CouchLoop",
    desc: "Looking for a reliable FMovies (fmoviesis.com) alternative in 2026? Stream 10,000+ free HD movies and TV series online with zero ads and no sign-up on CouchLoop.",
    keywords: "fmovies, fmovies alternative, fmoviesis, fmovies free, fmovies hd, fmovieswatch, fmoviesto3 alternative, official fmovies, 123movies, putlocker, putlockers, hdtoday, gomovies, sites like fmovies 2026, watch movies online free HD, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Does CouchLoop have multiple backup servers like FMovies?", a: "Yes. Each movie and episode offers 20+ compatible playback mirrors including Recommended, Dubbed, and Standard servers for quick switching." },
    ],
  },
  {
    slug: "aniwaves-alternative",
    heading: "AniWaves Alternative – Free Anime Sub & Dub",
    title: "AniWaves Alternative – Watch Anime Sub & Dub | CouchLoop",
    desc: "Stream subbed and dubbed anime episodes in HD on CouchLoop, a fast AniWaves alternative with zero sign-up and multi-language subtitle matching.",
    keywords: "aniwaves alternative, aniwaves.tv alternative, aniwave alternative 2026, watch anime online free sub dub, free HD anime streaming, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "What features from AniWaves does CouchLoop support?", a: "CouchLoop supports Sub and Dub toggles, episode grid navigation, seasonal trending anime discovery, and instant server mirror fallback." },
    ],
  },
  {
    slug: "shuttletv-alternative",
    heading: "ShuttleTV Alternative – Movies, Series & Anime",
    title: "ShuttleTV Alternative – Movies & Series HD | CouchLoop",
    desc: "Discover CouchLoop, a fast ShuttleTV alternative to watch trending movies, TV shows, and anime online free in HD with zero registration.",
    keywords: "shuttletv alternative, shuttletv.pk alternative, stream movies and TV shows free, watch trending series HD, zero registration movie site, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Can I browse both network series and anime on CouchLoop?", a: "Yes. CouchLoop combines Hollywood movies, network TV series, and Japanese anime in one fast, unified interface." },
    ],
  },
  {
    slug: "hindi-dubbed-movies",
    heading: "Hindi, Malayalam & Multi-Audio Movies",
    title: "Hindi & Malayalam Multi-Audio Movies HD | CouchLoop",
    desc: "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support and multi-subtitle matching on CouchLoop.",
    keywords: "Hindi dubbed movies free, Malayalam movies online, free anime Malayalam, multi language movies 2026, Tamil Telugu dubbed movies, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "How do I play Hindi or South Indian audio tracks when available?", a: "Select Hindi, Malayalam, Tamil, or Telugu from the player's language filter bar to surface multi-audio mirrors." },
    ],
  },
  {
    slug: "malayalam-sub-dub-movies",
    heading: "Malayalam Sub & Multi-Language Movies",
    title: "Malayalam Sub & Multi-Language Movies | CouchLoop",
    desc: "Stream popular movies and series with Malayalam subtitles, multi-audio mirrors, and fast HD servers on CouchLoop without registration.",
    keywords: "Malayalam subtitle movies, watch movies with Malayalam subtitles, free anime Malayalam, Tamil Telugu Hindi English movies, CouchLoop",
    isCollection: true,
    faqs: [
      { q: "Does CouchLoop support Malayalam subtitles for international films?", a: "Yes. OpenSubtitles integration and regional multi-language mirrors let you match Malayalam and global subtitles across movies and series." },
    ],
  },
  {
    slug: "community-chat",
    heading: "CouchLoop Community Chat – Live Rooms",
    title: "Community Chat – Live Rooms & Profiles | CouchLoop",
    desc: "Join real-time community channels, reply to threads, and connect with members on CouchLoop.",
    keywords: "CouchLoop community chat, movie anime discussion rooms, live chat channels",
  },
  {
    slug: "list",
    heading: "My Watchlist – Saved Movies & Anime",
    title: "My Watchlist – Saved Movies & Anime | CouchLoop",
    desc: "Access your saved movies, TV shows, and anime ready to watch anytime on CouchLoop.",
    keywords: "CouchLoop watchlist, saved movies list, anime watchlist",
    noindex: true,
  },
  {
    slug: "search",
    heading: "Search Free Movies, Series & Anime",
    title: "Search Free Movies, Series & Anime | CouchLoop",
    desc: "Search thousands of free movies in English, TV series, and Malayalam or multi-language anime on CouchLoop.",
    keywords: "search free movies, search anime sub dub, search TV shows online, CouchLoop search",
  },
  {
    slug: "promo",
    heading: "CouchLoop Launch Ad (16s HD)",
    title: "CouchLoop Promo Video Ad (16s HD) | CouchLoop",
    desc: "Watch and download the official 16-second HD CouchLoop promo video ad featuring movies, TV series, and anime streaming.",
    keywords: "CouchLoop promo video, free movies anime commercial, CouchLoop ad",
    isVideo: true,
  },
  {
    slug: "dmca",
    heading: "DMCA / Copyright Removal",
    title: "DMCA / Copyright Removal | CouchLoop",
    desc: "Read CouchLoop's Third-Party Content Disclaimer and DMCA link removal information.",
    keywords: "CouchLoop DMCA, copyright removal",
  },
  {
    slug: "terms",
    heading: "Terms of Service",
    title: "Terms of Service | CouchLoop",
    desc: "Review the Terms of Service governing use of CouchLoop.",
    keywords: "CouchLoop terms of service",
  },
  {
    slug: "privacy",
    heading: "Privacy Policy",
    title: "Privacy Policy | CouchLoop",
    desc: "Learn how CouchLoop handles local preferences, community chat data, and external links.",
    keywords: "CouchLoop privacy policy",
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const NAV_HTML = [
  ["/", "Home"],
  ["/movies", "Movies"],
  ["/series", "TV Series"],
  ["/anime", "Anime"],
  ["/watch-movies-no-ads", "No-Ads Guide"],
  ["/hianime-alternative", "HiAnime Alternative"],
  ["/aniwatch-alternative", "AniWatch Alternative"],
  ["/tsukuyomi-hianime-alternative", "Tsukuyomi Anime"],
  ["/free-all-movies-popular", "Free Movies List"],
  ["/free-anime-malayalam", "Malayalam Anime"],
  ["/search", "Search"],
]
  .map(([href, label]) => `<a href="${href}" style="color:#ffffff">${esc(label)}</a>`)
  .join("");

const GUIDE_LINKS_HTML = ROUTES.filter((r) => r.isCollection)
  .map((r) => `<a href="/${r.slug}" style="color:#c6c6c6">${esc(r.heading)}</a>`)
  .join(" · ");

for (const route of ROUTES) {
  const canonicalUrl = `${BASE_ORIGIN}/${route.slug}`;
  const graph = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${BASE_ORIGIN}/` },
        { "@type": "ListItem", position: 2, name: route.heading, item: canonicalUrl },
      ],
    },
  ];
  if (route.isCollection) {
    graph.push({
      "@type": "CollectionPage",
      name: route.title,
      description: route.desc,
      url: canonicalUrl,
      isPartOf: { "@type": "WebSite", name: "CouchLoop", url: `${BASE_ORIGIN}/` },
    });
  }
  if (route.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: route.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }
  if (route.isVideo) {
    graph.push({
      "@type": "VideoObject",
      name: "CouchLoop Launch Ad (16s HD)",
      description: route.desc,
      thumbnailUrl: `${BASE_ORIGIN}/og-image.png`,
      uploadDate: "2026-12-07",
      duration: "PT16S",
      contentUrl: `${BASE_ORIGIN}/couchloop-ad.mp4`,
      embedUrl: canonicalUrl,
    });
  }

  const ldJson = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  const faqHtml = route.faqs?.length
    ? `<section style="margin-top:24px"><h2>Frequently Asked Questions</h2>${route.faqs
        .map((f) => `<details open style="margin-top:10px"><summary><b>${esc(f.q)}</b></summary><p>${esc(f.a)}</p></details>`)
        .join("")}</section>`
    : "";

  const semanticBody = `<div id="root"><main style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:system-ui,sans-serif;background:#131313;color:#e2e2e2"><header><a href="/" style="color:#ffffff;font-weight:700;font-size:20px;text-decoration:none">CouchLoop</a><nav aria-label="Primary sections" style="margin-top:12px;display:flex;gap:14px;flex-wrap:wrap">${NAV_HTML}</nav></header><article style="margin-top:28px"><h1 style="color:#ffffff">${esc(route.heading)}</h1><p>${esc(route.desc)}</p>${faqHtml}<nav aria-label="Popular guides" style="margin-top:28px;font-size:14px;line-height:1.8">${GUIDE_LINKS_HTML}</nav></article></main></div>`;

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/>/,
      `<meta name="robots" content="${
        route.noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      }" />`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${esc(route.desc)}" />`,
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
      `<meta name="keywords" content="${esc(route.keywords)}" />`,
    )
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
    .replace(
      /<link\s+rel="alternate"\s+hreflang="en"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="en" href="${canonicalUrl}" />`,
    )
    .replace(
      /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/,
      `<link rel="alternate" hreflang="x-default" href="${canonicalUrl}" />`,
    )
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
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
    )
    .replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">${ldJson}</script>`,
    )
    .replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<\/body>|<script)/, `${semanticBody}\n  `);

  const routeDir = join(distDir, route.slug);
  mkdirSync(routeDir, { recursive: true });
  writeFileSync(join(routeDir, "index.html"), html, "utf8");
  writeFileSync(join(distDir, `${route.slug}.html`), html, "utf8");
}

console.log(`Generated ${ROUTES.length} semantic static route pages in dist/`);
