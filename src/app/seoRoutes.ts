import type { NavView } from "../shuttletv/types";

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoRouteMeta {
  path: string;
  view: NavView;
  heading: string;
  subtitle: string;
  title: string;
  description: string;
  keywords: string;
  faqs: SeoFaqItem[];
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    q: "Can I watch free movies online in HD on CouchLoop without signing up?",
    a: "Yes. CouchLoop lets you browse and stream trending movies, full TV series, and anime in HD with zero registration required, multi-server fallback, and a local watchlist saved in your browser.",
  },
  {
    q: "Does CouchLoop offer both Sub and Dub anime streaming?",
    a: "Yes. You can toggle between Japanese Subtitled (Sub) and English Dubbed (Dub) anime streams, switch episodes from the player panel, and filter mirrors by Malayalam, English, Hindi, and global subtitles.",
  },
  {
    q: "How do I switch streaming servers or subtitle languages if a link is slow?",
    a: "Inside the player workspace, use the Stream Server tabs (Recommended, Dubbed, Standard) or the Filter by Language bar to highlight mirrors matching your preferred audio dub or subtitle track.",
  },
  {
    q: "Can I browse shows from Netflix, Prime Video, Disney+, Max, Hulu, and Apple TV+?",
    a: "Yes. CouchLoop includes curated network shelves for Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+, and Paramount+ alongside genre, year, and popularity filters.",
  },
];

export const SEO_ROUTES: SeoRouteMeta[] = [
  {
    path: "/watch-movies-online-free",
    view: "movie",
    heading: "Watch Movies Online Free HD",
    subtitle:
      "Watch over 10,000 full movies and TV shows online free in HD with zero ads, zero registration, organized by popularity and updated daily.",
    title: "Watch Movies Online Free HD – No Sign-Up | CouchLoop",
    description:
      "Watch free movies online in HD with zero ads and no registration. Stream 10,000+ movies & TV series organized by popularity and updated daily on CouchLoop.",
    keywords:
      "watch movies online free, free movies online, watch full movies online free, 1080p free movies, stream movies no sign up, fmovies, fmovies free, fmovies hd, fmoviesis, 123movies, putlocker, putlockers, hdtoday, gomovies, Free - All movies list, shuttletv, CouchLoop",
    faqs: [
      {
        q: "How do I watch full movies online free in 1080p HD on CouchLoop?",
        a: "Click any movie poster to launch the player workspace, pick your preferred HD server mirror, and toggle subtitles in English, Malayalam, Hindi, or 40+ other languages.",
      },
      {
        q: "Do I need an account or subscription to stream free movies?",
        a: "No account, credit card, or sign-up is needed. Your Watchlist and theme preferences stay saved locally on your device.",
      },
    ],
  },
  {
    path: "/watch-anime-online-free",
    view: "anime",
    heading: "Watch Anime Online Free (Sub & Dub)",
    subtitle:
      "Watch anime online free in HD with English Subbed and Dubbed streams, smooth playback, latest episodes updated daily, and no account required.",
    title: "Watch Anime Online Free HD Sub & Dub | CouchLoop",
    description:
      "Stream thousands of anime series and movies for free in HD quality. Watch English Sub & Dub anime online with smooth playback, daily updates, and zero registration.",
    keywords:
      "watch anime online free, free anime streaming online, anime free, sub dub anime, free anime sub and dub, hianime, hianimes.se, hianime.ba, aniwatch, aniwatchtv, animeback, tsukuyomi, aniwaves, aniwave, watch anime HD, anime streaming no ads, free anime Malayalam, CouchLoop anime",
    faqs: [
      {
        q: "Are both English Dub and Japanese Sub anime episodes available?",
        a: "Yes. Switch instantly between Sub and Dub tabs inside the CouchLoop anime player and choose from multiple fast backup mirrors per episode.",
      },
      {
        q: "Can I watch ongoing 2026 seasonal anime in HD?",
        a: "Yes. CouchLoop syncs live anime popularity and trending charts so new seasonal series and classic anime movies appear right on the Anime shelf.",
      },
    ],
  },
  {
    path: "/hianime-alternative",
    view: "anime",
    heading: "HiAnime & 9anime Alternative – Free Anime",
    subtitle:
      "Stream thousands of English Subbed and Dubbed anime series and movies for free in HD quality with smooth playback, daily updates, and no registration required.",
    title: "HiAnime & 9anime Alternative – Free Anime | CouchLoop",
    description:
      "Stream thousands of anime series and movies for free in HD on CouchLoop—the fast HiAnime, AniWatch, and 9anime alternative with English Sub & Dub and no account.",
    keywords:
      "hianime alternative, hianime, hianimes.se, hianime.ba, aniwatch alternative, animeback alternative, tsukuyomi alternative, 9anime alternative, gogoanime alternative, sites like hianime 2026, watch anime online free no ads, sub dub anime streaming, CouchLoop",
    faqs: [
      {
        q: "Why use CouchLoop as a HiAnime or 9anime alternative?",
        a: "CouchLoop pairs a Material You dark interface with direct Sub/Dub switching, AniList-powered anime discovery, and instant fallback servers without cluttered popups.",
      },
      {
        q: "Does CouchLoop remember my anime watchlist without creating an account?",
        a: "Yes. Tap the + button on any anime card to save it directly to your local browser Watchlist for one-click access anytime.",
      },
    ],
  },
  {
    path: "/aniwatch-alternative",
    view: "anime",
    heading: "AniWatch & AnimeBack Alternative – Free SUB & DUB",
    subtitle:
      "Watch your favorite SUB and DUB anime series and movies in HD anytime on a fast AniWatch, AniWatchTV, and AnimeBack alternative with zero account friction.",
    title: "AniWatch & AnimeBack Alternative – Free SUB/DUB | CouchLoop",
    description:
      "Watch free anime online SUB and DUB in HD on CouchLoop, the clean AniWatch (aniwatchtv.ws) & AnimeBack alternative with smooth playback and instant episode switching.",
    keywords:
      "aniwatch, aniwatchtv, aniwatchtv.ws, aniwatch official, aniwatch alternative, animeback, animeback.net, zoro.to alternative, watch free anime online SUB and DUB, free anime series and movies HD, CouchLoop anime",
    faqs: [
      {
        q: "Does CouchLoop support both SUB and DUB anime like AniWatch and AnimeBack?",
        a: "Yes. Every anime series lets you switch between SUB and DUB inside the player with full episode selectors and multiple HD backup servers.",
      },
      {
        q: "Can I watch anime movies and ongoing series without creating an account?",
        a: "Yes. Start watching immediately with no sign-up, and bookmark series in your local browser Watchlist.",
      },
    ],
  },
  {
    path: "/tsukuyomi-hianime-alternative",
    view: "anime",
    heading: "Tsukuyomi & HiAnime Alternative – Trending Anime",
    subtitle:
      "Explore trending anime and latest episodes updated daily—stream subbed and dubbed anime instantly in HD with smooth playback and zero registration.",
    title: "Tsukuyomi & HiAnime Alternative – Free Anime | CouchLoop",
    description:
      "Watch anime online free and stream subbed & dubbed anime instantly on CouchLoop—explore trending anime and latest episodes like Tsukuyomi.tv and HiAnime.",
    keywords:
      "tsukuyomi, tsukuyomi.tv, tsukuyomi anime, hianimes.se, hianime.ba, watch anime online free, stream subbed dubbed anime instantly, trending anime latest episodes, CouchLoop",
    faqs: [
      {
        q: "How often are trending anime and latest episodes updated?",
        a: "CouchLoop pulls live AniList trending and popularity rankings continuously so newly airing episodes and seasonal hits stay up to date.",
      },
    ],
  },
  {
    path: "/watch-movies-no-ads",
    view: "movie",
    heading: "Watch Free Movies & Anime With No Ads",
    subtitle:
      "Enjoy distraction-free HD cinema in a clean Material You layout built for speed—no intrusive banners, zero sign-up walls, and reliable fallback mirrors.",
    title: "Watch Free Movies & Anime No Ads in HD | CouchLoop",
    description:
      "Stream free HD movies, TV series, and anime on a fast, clean website with a Material You layout, multi-language subtitles, and zero account friction.",
    keywords:
      "free movie websites no ads, watch anime no ads, free streaming sites without ads 2026, ad free movie website, clean movie streaming layout, CouchLoop",
    faqs: [
      {
        q: "What makes CouchLoop cleaner than typical free movie sites?",
        a: "CouchLoop removes cluttered banner grids and confusing fake download links, organizing trending movies, series, and anime into one responsive Material You interface.",
      },
      {
        q: "Can I filter streams by audio and subtitle language?",
        a: "Yes. Use the Filter by Language selector inside the player workspace to prioritize English, Malayalam, Hindi, Spanish, Japanese, and other language mirrors.",
      },
    ],
  },
  {
    path: "/best-free-movies-2026",
    view: "movie",
    heading: "Best Free Movies Website 2026",
    subtitle:
      "Stream trending 2026 releases and top-rated HD films across fast multi-language mirrors with instant English and international subtitles.",
    title: "Best Free Movies Website 2026 – HD Films | CouchLoop",
    description:
      "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast streaming mirrors with no sign-up.",
    keywords:
      "best free movies website 2026, free movies 2026, watch movies online free HD, free movies in English, fmoviesto3, shuttletv.pk, CouchLoop",
    faqs: [
      {
        q: "How does CouchLoop find trending 2026 movies and top-rated classics?",
        a: "CouchLoop indexes top-rated and trending catalogs automatically by genre, release year, and viewer ratings so you can browse 2026 hits alongside all-time favorites.",
      },
      {
        q: "Which genres can I filter on the 2026 Movies browser?",
        a: "Filter instantly across Action, Sci-Fi, Thriller, Comedy, Horror, Drama, Romance, Animation, Documentary, and Crime.",
      },
    ],
  },
  {
    path: "/free-movies-in-english",
    view: "movie",
    heading: "Free Movies in English",
    subtitle:
      "Browse popular Hollywood hits, classics, and new releases in English audio with optional subtitles across multiple HD servers.",
    title: "Free Movies in English – Watch HD Films | CouchLoop",
    description:
      "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant closed captions, and zero sign-up required.",
    keywords:
      "free movies in English, watch English movies free online, HD English movies 2026, free streaming movies, watch movies without registration, CouchLoop",
    faqs: [
      {
        q: "Are English subtitles included for free English movies?",
        a: "Yes. CouchLoop integrates multi-language subtitle tracks including English SDH alongside fast HD server mirrors.",
      },
    ],
  },
  {
    path: "/free-anime-malayalam",
    view: "anime",
    heading: "Free Anime Malayalam & Multi-Language",
    subtitle:
      "Watch popular anime episode by episode with multi-language subtitle tracks including Malayalam, English, Hindi, and Japanese audio.",
    title: "Free Anime Malayalam – Watch Sub & Dub | CouchLoop",
    description:
      "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server switching and zero registration.",
    keywords:
      "free anime Malayalam, Malayalam anime sub dub, watch anime free in Malayalam, anime streaming 2026, Malayalam subtitles anime, CouchLoop anime",
    faqs: [
      {
        q: "How do I find Malayalam subtitles or regional language anime mirrors?",
        a: "Open any anime title and select Malayalam in the player's Filter by Language bar to highlight compatible mirrors and subtitle tracks.",
      },
    ],
  },
  {
    path: "/watch-anime-sub-dub",
    view: "anime",
    heading: "Watch Free Anime Sub & Dub",
    subtitle:
      "Stream trending Japanese subbed and dubbed anime series in HD with quick server fallback and multi-language subtitle matching.",
    title: "Watch Free Anime Sub & Dub Online 2026 | CouchLoop",
    description:
      "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
    keywords:
      "watch anime free sub dub, free anime streaming 2026, free anime Malayalam, dubbed anime online, Japanese subbed anime, CouchLoop",
    faqs: [
      {
        q: "Can I watch anime movies as well as multi-season anime series?",
        a: "Yes. Use the Anime Movie and Anime Series filter pills in the Anime catalog to jump directly to theatrical films or multi-episode series.",
      },
    ],
  },
  {
    path: "/free-tv-series-online",
    view: "series",
    heading: "Free TV Series Online",
    subtitle:
      "Binge full seasons and episodes across drama, sci-fi, crime, action, and comedy with multi-language audio and subtitle support.",
    title: "Free TV Series Online – HD Shows & Seasons | CouchLoop",
    description:
      "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles and fast episode switching on CouchLoop.",
    keywords:
      "free TV series online, watch TV shows free 2026, stream series HD English Malayalam Hindi, binge full seasons free, CouchLoop series",
    faqs: [
      {
        q: "Can I switch between seasons and individual episodes inside the player?",
        a: "Yes. Every TV series opens with a full interactive season selector and episode list so you can jump to any episode in one click.",
      },
    ],
  },
  {
    path: "/123movies-soap2day-alternative",
    view: "movie",
    heading: "123Movies & Soap2Day Alternative 2026",
    subtitle:
      "Switch to a fast, modern 123Movies and Soap2Day alternative with curated genres, clean navigation, local Watchlist, and reliable HD mirrors.",
    title: "123Movies & Soap2Day Alternative 2026 | CouchLoop",
    description:
      "Searching for a safe, working 123Movies or Soap2Day alternative in 2026? Stream HD movies, series, and anime free on CouchLoop with no sign-up.",
    keywords:
      "123movies alternative, soap2day alternative, sites like soap2day 2026, sites like 123movies, watch movies online free HD, CouchLoop",
    faqs: [
      {
        q: "Is CouchLoop better than old 123Movies or Soap2Day clone sites?",
        a: "Yes. Instead of cluttered clone pages, CouchLoop delivers a responsive Material You catalog across movies, series, and anime with customizable themes and dark mode.",
      },
    ],
  },
  {
    path: "/cineby-watchseries-alternative",
    view: "series",
    heading: "Cineby & WatchSeries Alternative",
    subtitle:
      "Browse trending TV shows, Netflix and HBO originals, and cinema hits in one clean Cineby and WatchSeries alternative built for speed.",
    title: "Cineby & WatchSeries Alternative – HD TV | CouchLoop",
    description:
      "Explore CouchLoop, a fast Cineby and WatchSeries alternative to binge HD TV shows, movies, and anime across top networks with zero registration.",
    keywords:
      "cineby alternative, watchseries alternative, watch series online free HD, free streaming TV shows, stream Netflix Prime shows free, CouchLoop",
    faqs: [
      {
        q: "Can I filter shows by streaming network like Netflix, Max, or Prime Video?",
        a: "Yes. Use the Streaming Network Shelf on the homepage or the Series browser to switch directly between Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+, and Paramount+.",
      },
    ],
  },
  {
    path: "/free-all-movies-popular",
    view: "movie",
    heading: "Free - All Movies List (Popular HD Movies)",
    subtitle:
      "Find all the best free movies to watch right now organized by popularity and updated daily—browse trending cinema, genre hits, and top-rated picks.",
    title: "Free - All Movies List – Popular Free Movies | CouchLoop",
    description:
      "What are the best free movies to watch right now? Browse CouchLoop's Free - All movies list organized by popularity and updated daily in HD with no sign-up.",
    keywords:
      "Free - All movie list, Free - All movies, movies to watch on Free - All, list of free movies, free movies organized by popularity, JustWatch free movies, watch free movies online, CouchLoop",
    faqs: [
      {
        q: "How are free movies organized on CouchLoop?",
        a: "Movies are organized by popularity, release year, IMDb/Cinemeta rating, and genre, and updated daily so you never miss trending releases.",
      },
    ],
  },
  {
    path: "/fmovies-alternative-2026",
    view: "movie",
    heading: "FMovies Alternative 2026 – Free HD Cinema",
    subtitle:
      "Watch over 10,000 full HD movies and TV series online free without registering or paying—a fast, clean FMovies alternative updated daily.",
    title: "FMovies Alternative 2026 – Free HD Movies | CouchLoop",
    description:
      "Looking for a reliable FMovies (fmoviesis.com) alternative in 2026? Stream 10,000+ free HD movies and TV series online with zero ads and no sign-up on CouchLoop.",
    keywords:
      "fmovies, fmovies alternative, fmoviesis, fmovies free, fmovies hd, fmovieswatch, fmoviesto3 alternative, official fmovies, 123movies, putlocker, putlockers, hdtoday, gomovies, sites like fmovies 2026, watch movies online free HD, CouchLoop",
    faqs: [
      {
        q: "Does CouchLoop have multiple backup servers like FMovies?",
        a: "Yes. Each movie and episode offers 20+ compatible playback mirrors including Recommended, Dubbed, and Standard servers for quick switching.",
      },
    ],
  },
  {
    path: "/aniwaves-alternative",
    view: "anime",
    heading: "AniWaves Alternative – Free Anime Sub & Dub",
    subtitle:
      "Stream trending and top-rated anime on a fast AniWaves alternative featuring instant Sub/Dub switching, episode grids, and clean playback.",
    title: "AniWaves Alternative – Watch Anime Sub & Dub | CouchLoop",
    description:
      "Stream subbed and dubbed anime episodes in HD on CouchLoop, a fast AniWaves alternative with zero sign-up and multi-language subtitle matching.",
    keywords:
      "aniwaves alternative, aniwaves.tv alternative, aniwave alternative 2026, watch anime online free sub dub, free HD anime streaming, CouchLoop",
    faqs: [
      {
        q: "What features from AniWaves does CouchLoop support?",
        a: "CouchLoop supports Sub and Dub toggles, episode grid navigation, seasonal trending anime discovery, and instant server mirror fallback.",
      },
    ],
  },
  {
    path: "/shuttletv-alternative",
    view: "movie",
    heading: "ShuttleTV Alternative – Movies, Series & Anime",
    subtitle:
      "Browse Netflix, Prime Video, Disney+, Max, Hulu, Apple TV+, and anime catalogs together with multi-server playback and a local watchlist.",
    title: "ShuttleTV Alternative – Movies & Series HD | CouchLoop",
    description:
      "Discover CouchLoop, a fast ShuttleTV alternative to watch trending movies, TV shows, and anime online free in HD with zero registration.",
    keywords:
      "shuttletv alternative, shuttletv.pk alternative, stream movies and TV shows free, watch trending series HD, zero registration movie site, CouchLoop",
    faqs: [
      {
        q: "Can I browse both network series and anime on CouchLoop?",
        a: "Yes. CouchLoop combines Hollywood movies, network TV series, and Japanese anime in one fast, unified interface.",
      },
    ],
  },
  {
    path: "/hindi-dubbed-movies",
    view: "movie",
    heading: "Hindi, Malayalam & Multi-Audio Movies",
    subtitle:
      "Explore popular films paired with multi-language mirror availability for Hindi, Malayalam, Tamil, Telugu, English, and more.",
    title: "Hindi & Malayalam Multi-Audio Movies HD | CouchLoop",
    description:
      "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support and multi-subtitle matching on CouchLoop.",
    keywords:
      "Hindi dubbed movies free, Malayalam movies online, free anime Malayalam, multi language movies 2026, Tamil Telugu dubbed movies, CouchLoop",
    faqs: [
      {
        q: "How do I play Hindi or South Indian audio tracks when available?",
        a: "Select Hindi, Malayalam, Tamil, or Telugu from the player's language filter bar to surface multi-audio mirrors.",
      },
    ],
  },
  {
    path: "/malayalam-sub-dub-movies",
    view: "movie",
    heading: "Malayalam Sub & Multi-Language Movies",
    subtitle:
      "Find popular international movies and series with Malayalam, Tamil, Telugu, Hindi, and English subtitle tracks and regional mirror support.",
    title: "Malayalam Sub & Multi-Language Movies | CouchLoop",
    description:
      "Stream popular movies and series with Malayalam subtitles, multi-audio mirrors, and fast HD servers on CouchLoop without registration.",
    keywords:
      "Malayalam subtitle movies, watch movies with Malayalam subtitles, free anime Malayalam, Tamil Telugu Hindi English movies, CouchLoop",
    faqs: [
      {
        q: "Does CouchLoop support Malayalam subtitles for international films?",
        a: "Yes. OpenSubtitles integration and regional multi-language mirrors let you match Malayalam and global subtitles across movies and series.",
      },
    ],
  },
];

export const SEO_ROUTE_BY_PATH: Record<string, SeoRouteMeta> = Object.fromEntries(
  SEO_ROUTES.map((r) => [r.path, r]),
);
