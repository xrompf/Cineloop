import type { NavView } from "../shuttletv/types";

export interface SeoCollectionConfig {
  path: string;
  view: NavView;
  heading: string;
  subtitle: string;
  title: string;
  description: string;
  keywords: string;
}

export const SEO_COLLECTIONS: SeoCollectionConfig[] = [
  {
    path: "/best-free-movies-2026",
    view: "movie",
    heading: "Best Free Movies Website 2026",
    subtitle:
      "Stream trending 2026 releases and top-rated HD films across multi-language mirrors with instant English and international subtitles.",
    title: "Best Free Movies Website 2026 – Watch HD Films | CouchLoop",
    description:
      "Discover CouchLoop, the best free movies website 2026 to stream HD movies in English and global languages across fast mirrors.",
    keywords:
      "best free movies website 2026, free movies 2026, watch movies online free HD, free movies in English, CouchLoop",
  },
  {
    path: "/free-movies-in-english",
    view: "movie",
    heading: "Free Movies in English",
    subtitle:
      "Browse popular Hollywood hits, classics, and new releases in English audio with optional subtitles across multiple HD servers.",
    title: "Free Movies in English – Watch Full HD Films Online | CouchLoop",
    description:
      "Stream free movies in English in Full HD on CouchLoop with fast streaming servers, instant subtitles, and zero sign-up required.",
    keywords:
      "free movies in English, watch English movies free online, HD English movies 2026, free streaming movies, CouchLoop",
  },
  {
    path: "/free-anime-malayalam",
    view: "anime",
    heading: "Free Anime Malayalam & Multi-Language",
    subtitle:
      "Watch popular anime episode by episode with multi-language subtitle tracks including Malayalam, English, Hindi, and Japanese audio.",
    title: "Free Anime Malayalam – Watch Sub & Dub Anime HD | CouchLoop",
    description:
      "Stream free anime Malayalam subtitles and multi-language anime dubs in HD on CouchLoop with instant server and episode switching.",
    keywords:
      "free anime Malayalam, Malayalam anime sub dub, watch anime free in Malayalam, anime streaming 2026, CouchLoop anime",
  },
  {
    path: "/watch-anime-sub-dub",
    view: "anime",
    heading: "Watch Free Anime Sub & Dub",
    subtitle:
      "Stream trending Japanese subbed and dubbed anime series in HD with quick server fallback and multi-language subtitle matching.",
    title: "Watch Free Anime Sub & Dub Online in 2026 | CouchLoop",
    description:
      "Watch free anime sub and dub online in HD on CouchLoop with Malayalam, English, Hindi, and global subtitle mirror compatibility.",
    keywords:
      "watch anime free sub dub, free anime streaming 2026, free anime Malayalam, dubbed anime online, CouchLoop",
  },
  {
    path: "/free-tv-series-online",
    view: "series",
    heading: "Free TV Series Online",
    subtitle:
      "Binge full seasons and episodes across drama, sci-fi, crime, action, and comedy with multi-language audio and subtitle support.",
    title: "Free TV Series Online – Watch HD Shows & Episodes | CouchLoop",
    description:
      "Stream free TV series online in HD across drama, sci-fi, crime, and comedy with multi-language subtitles on CouchLoop.",
    keywords:
      "free TV series online, watch TV shows free 2026, stream series HD English Malayalam Hindi, CouchLoop series",
  },
  {
    path: "/hindi-dubbed-movies",
    view: "movie",
    heading: "Hindi, Malayalam & Multi-Audio Movies",
    subtitle:
      "Explore popular films paired with multi-language mirror availability for Hindi, Malayalam, Tamil, Telugu, English, and more.",
    title: "Hindi & Malayalam Multi-Audio Free Movies HD | CouchLoop",
    description:
      "Watch free HD movies with Hindi, Malayalam, Tamil, Telugu, and English language mirror support on CouchLoop.",
    keywords:
      "Hindi dubbed movies free, Malayalam movies online, free anime Malayalam, multi language movies 2026, CouchLoop",
  },
];

export const SEO_COLLECTION_MAP: Record<string, SeoCollectionConfig> = Object.fromEntries(
  SEO_COLLECTIONS.map((item) => [item.path, item]),
);
