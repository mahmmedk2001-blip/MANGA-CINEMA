import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search, Play, Heart, Star, Film, Tv, Users, Newspaper, Settings, Shield,
  Globe, X, Menu, ChevronRight, ChevronLeft, Clock, Calendar, Award,
  ExternalLink, Plus, Trash2, Edit3, Check, AlertCircle, Info, Mail,
  FileText, Lock, Eye, EyeOff, LayoutDashboard, Sparkles, TrendingUp,
  Layers, ArrowLeft, ArrowRight, Bookmark, CheckCircle2, RefreshCw
} from 'lucide-react';

const firebaseConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN && import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID);

// ============================================================================
// 1. I18N DICTIONARY (Arabic RTL & English LTR)
// ============================================================================
const TRANSLATIONS = {
  ar: {
    brand: "MANGA CINEMA",
    tagline: "منصتك السينمائية لاكتشاف الأفلام، المسلسلات، وعالم النجوم",
    nav: {
      home: "الرئيسية",
      movies: "الأفلام",
      tv: "المسلسلات",
      people: "الممثلون",
      news: "الأخبار والمقالات",
      watchlist: "المفضلة",
      admin: "لوحة الإدارة"
    },
    searchPlaceholder: "ابحث عن فيلم، مسلسل، أو ممثل...",
    hero: {
      watchTrailer: "شاهد التريلر",
      details: "التفاصيل الكاملة",
      addToWatchlist: "أضف للمفضلة",
      inWatchlist: "في المفضلة",
      featured: "اختيار سينمائي مميز"
    },
    sections: {
      trending: "الرائج الآن",
      latest: "أحدث الأفلام",
      topRated: "الأعلى تقييمًا",
      tvShows: "المسلسلات التلفزيونية",
      genres: "تصفح حسب التصنيف",
      allGenres: "الكل",
      editorial: "أحدث المقالات والمراجعات الأصلية",
      similar: "أعمال مشابهة قد تعجبك",
      cast: "طاقم العمل والممثلون",
      gallery: "معرض الصور والبوسترات",
      filmography: "الأعمال الفنية"
    },
    details: {
      releaseDate: "تاريخ الإصدار",
      runtime: "المدة",
      rating: "التقييم",
      language: "اللغة الأصلية",
      director: "المخرج",
      overview: "القصة",
      seasons: "المواسم",
      episodes: "الحلقات",
      birthday: "تاريخ الميلاد",
      birthplace: "مكان الميلاد",
      biography: "السيرة الذاتية",
      noTrailer: "عذرًا، التريلر الرسمي غير متوفر حاليًا لهذا العمل.",
      minutes: "دقيقة",
      back: "العودة"
    },
    watchlist: {
      title: "قائمة المفضلة (Watchlist)",
      emptyTitle: "قائمة المفضلة فارغة حاليًا",
      emptyDesc: "ابدأ باستكشاف الأفلام والمسلسلات وأضف أعمالك المفضلة لتعود إليها في أي وقت.",
      exploreBtn: "استكشف الأعمال"
    },
    search: {
      resultsFor: "نتائج البحث عن:",
      noResults: "لم يتم العثور على نتائج مطابقة لبحثك.",
      clearSearch: "مسح البحث",
      filterAll: "الكل",
      filterMovies: "أفلام",
      filterTV: "مسلسلات",
      filterPeople: "ممثلون"
    },
    legal: {
      about: "من نحن",
      contact: "اتصل بنا",
      privacy: "سياسة الخصوصية",
      terms: "شروط الاستخدام",
      dmca: "سياسة حقوق النشر (DMCA)",
      credits: "اعتمادات TMDB"
    },
    ads: {
      placeholderLabel: "مساحة إعلانية مهيأة لـ Google AdSense",
      disabledNote: "الإعلانات متوقفة لحين الموافقة وربط رقم الناشر وإعداد الموافقة على ملفات الارتباط"
    },
    admin: {
      title: "لوحة الإدارة الآمنة",
      loginPrompt: "تسجيل دخول الإدارة غير مفعّل في النسخة الحالية.",
      passwordPlaceholder: "كلمة المرور...",
      loginBtn: "دخول",
      logoutBtn: "تسجيل الخروج",
      wrongPass: "كلمة المرور غير صحيحة!",
      tabs: {
        overview: "نظرة عامة",
        articles: "إدارة المقالات",
        ads: "إعدادات الإعلانات (AdSense)",
        api: "إعدادات TMDB API و SEO"
      }
    },
    footer: {
      rights: "جميع الحقوق محفوظة © 2026 MANGA CINEMA.",
      tmdbNotice: "This product uses the TMDB API but is not endorsed or certified by TMDB.",
      quickLinks: "روابط سريعة",
      legalLinks: "القانونية والاعتمادات",
      connect: "تواصل معنا"
    },
    common: {
      loading: "جاري التحميل...",
      error: "حدث خطأ أثناء الاتصال بالخدمة. يرجى المحاولة لاحقًا.",
      viewAll: "عرض الكل",
      readMore: "اقرأ المقال",
      saveChanges: "حفظ الإعدادات",
      savedSuccess: "تم حفظ الإعدادات بنجاح!"
    }
  },
  en: {
    brand: "MANGA CINEMA",
    tagline: "Your cinematic destination to discover movies, series, and stars",
    nav: {
      home: "Home",
      movies: "Movies",
      tv: "TV Shows",
      people: "People",
      news: "News & Articles",
      watchlist: "Watchlist",
      admin: "Admin Panel"
    },
    searchPlaceholder: "Search movies, TV shows, or actors...",
    hero: {
      watchTrailer: "Watch Trailer",
      details: "Full Details",
      addToWatchlist: "Add to Watchlist",
      inWatchlist: "In Watchlist",
      featured: "Featured Cinematic Pick"
    },
    sections: {
      trending: "Trending Now",
      latest: "Latest Movies",
      topRated: "Top Rated",
      tvShows: "TV Series",
      genres: "Browse by Genre",
      allGenres: "All",
      editorial: "Original Editorial & Reviews",
      similar: "Similar Titles You May Like",
      cast: "Cast & Crew",
      gallery: "Gallery & Posters",
      filmography: "Known For / Filmography"
    },
    details: {
      releaseDate: "Release Date",
      runtime: "Runtime",
      rating: "Rating",
      language: "Original Language",
      director: "Director",
      overview: "Overview",
      seasons: "Seasons",
      episodes: "Episodes",
      birthday: "Birthday",
      birthplace: "Place of Birth",
      biography: "Biography",
      noTrailer: "Sorry, no official trailer is currently available for this title.",
      minutes: "min",
      back: "Back"
    },
    watchlist: {
      title: "My Watchlist",
      emptyTitle: "Your watchlist is currently empty",
      emptyDesc: "Start exploring movies and TV shows and save your favorites to watch later.",
      exploreBtn: "Explore Catalog"
    },
    search: {
      resultsFor: "Search results for:",
      noResults: "No matching results found for your query.",
      clearSearch: "Clear Search",
      filterAll: "All",
      filterMovies: "Movies",
      filterTV: "TV Shows",
      filterPeople: "People"
    },
    legal: {
      about: "About Us",
      contact: "Contact Us",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
      dmca: "DMCA / Copyright",
      credits: "TMDB Credits"
    },
    ads: {
      placeholderLabel: "Google AdSense Responsive Ad Slot",
      disabledNote: "Ads disabled until approval, publisher setup and consent configuration"
    },
    admin: {
      title: "Secure Admin Dashboard",
      loginPrompt: "Admin sign-in is disabled in this preview build.",
      passwordPlaceholder: "Password...",
      loginBtn: "Sign In",
      logoutBtn: "Sign Out",
      wrongPass: "Incorrect password!",
      tabs: {
        overview: "Overview",
        articles: "Manage Articles",
        ads: "AdSense Settings",
        api: "TMDB API & SEO"
      }
    },
    footer: {
      rights: "All rights reserved © 2026 MANGA CINEMA.",
      tmdbNotice: "This product uses the TMDB API but is not endorsed or certified by TMDB.",
      quickLinks: "Quick Links",
      legalLinks: "Legal & Credits",
      connect: "Connect With Us"
    },
    common: {
      loading: "Loading...",
      error: "An error occurred while connecting to the service. Please try again later.",
      viewAll: "View All",
      readMore: "Read Article",
      saveChanges: "Save Settings",
      savedSuccess: "Settings saved successfully!"
    }
  }
};

// ============================================================================
// 2. RICH SEED CATALOG (Fallback & Instant High-Quality Preview)
//    Note: No hardcoded API keys are included. Real TMDB live fetches activate
//    automatically when the user supplies a TMDB API Key in the Admin Panel.
// ============================================================================
const GENRES = [
  { id: 28, ar: "أكشن", en: "Action" },
  { id: 878, ar: "خيال علمي", en: "Sci-Fi" },
  { id: 18, ar: "دراما", en: "Drama" },
  { id: 53, ar: "إثارة وتشويق", en: "Thriller" },
  { id: 12, ar: "مغامرة", en: "Adventure" },
  { id: 16, ar: "أنيميشن", en: "Animation" },
  { id: 80, ar: "جريمة", en: "Crime" }
];

const SEED_PEOPLE = [
  {
    id: 525,
    name: "Christopher Nolan",
    name_ar: "كريستوفر نولان",
    role: "Director",
    role_ar: "مخرج وكاتب سيناريو",
    birthday: "1970-07-30",
    birthplace: "London, England, UK",
    profile_path: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80",
    biography_ar: "مخرج وكاتب سيناريو ومنتج بريطاني-أمريكي، يُعد من أبرز المخرجين في السينما الحديثة، ويشتهر بأعماله المعقدة بصريًا وفلسفيًا مثل Inception وInterstellar وOppenheimer.",
    biography_en: "British-American filmmaker known for his Hollywood blockbusters with complex storytelling, holding a reputation as one of the leading filmmakers of the 21st century."
  },
  {
    id: 1190668,
    name: "Timothée Chalamet",
    name_ar: "تيموثي شالاميه",
    role: "Actor",
    role_ar: "ممثل",
    birthday: "1995-12-27",
    birthplace: "New York City, USA",
    profile_path: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80",
    biography_ar: "ممثل أمريكي-فرنسي شاب حقق شهرة عالمية بفضل أدائه الاستثنائي في أفلام مثل Dune وCall Me by Your Name وWonka.",
    biography_en: "American and French actor who rose to prominence with compelling dramatic and blockbuster performances in Dune, Interstellar, and Wonka."
  },
  {
    id: 505710,
    name: "Zendaya",
    name_ar: "زيندايا",
    role: "Actress",
    role_ar: "ممثلة ومغنية",
    birthday: "1996-09-01",
    birthplace: "Oakland, California, USA",
    profile_path: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    biography_ar: "ممثلة ومغنية أمريكية حاصلة على عدة جوائز إيمي، اشتهرت بأدوارها في سلسلة Dune وEuphoria وأفلام Spider-Man.",
    biography_en: "American actress and singer whose acclaimed performances span Dune, Euphoria, and the Spider-Man film series."
  },
  {
    id: 2037,
    name: "Cillian Murphy",
    name_ar: "كيليان مورفي",
    role: "Actor",
    role_ar: "ممثل",
    birthday: "1976-05-25",
    birthplace: "Douglas, Cork, Ireland",
    profile_path: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80",
    biography_ar: "ممثل أيرلندي قدير، فاز بجائزة الأوسكار لأفضل ممثل عن دوره في Oppenheimer، كما اشتهر بشخصية توماس شيلبي في مسلسل Peaky Blinders.",
    biography_en: "Irish actor renowned for intense, nuanced performances in Oppenheimer, Peaky Blinders, Inception, and Dunkirk."
  },
  {
    id: 1245,
    name: "Rebecca Ferguson",
    name_ar: "ريبيكا فيرجسون",
    role: "Actress",
    role_ar: "ممثلة",
    birthday: "1983-10-19",
    birthplace: "Stockholm, Sweden",
    profile_path: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
    biography_ar: "ممثلة سويدية تألقت في سلسلة Mission: Impossible وملحمة Dune ومسلسل الخيال العلمي Silo.",
    biography_en: "Swedish actress celebrated for her commanding screen presence in Dune, Mission: Impossible, and Silo."
  }
];

const SEED_MOVIES = [
  {
    id: 693134,
    media_type: "movie",
    title_ar: "كثيب: الجزء الثاني (Dune: Part Two)",
    title_en: "Dune: Part Two",
    tagline_ar: "ليعش المقاتلون.",
    tagline_en: "Long live the fighters.",
    overview_ar: "يتحد بول أتريدس مع تشاني وفريمن بينما يسعى للانتقام من المتآمرين الذين دمروا عائلته. في مواجهة خيار بين حب حياته ومصير الكون المعروف، يسعى لمنع مستقبل مروع لا يستطيع سواه التنبؤ به.",
    overview_en: "Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    poster_path: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.6,
    release_date: "2024-02-28",
    runtime: 166,
    original_language: "EN",
    genre_ids: [878, 12, 28],
    director: "Denis Villeneuve",
    trailer_youtube_id: "Way9Dexny3w",
    cast_ids: [1190668, 505710, 1245],
    category: "trending",
    gallery: [
      "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=900&q=80"
    ]
  },
  {
    id: 872585,
    media_type: "movie",
    title_ar: "أوبنهايمر (Oppenheimer)",
    title_en: "Oppenheimer",
    tagline_ar: "العالم يتغير إلى الأبد.",
    tagline_en: "The world forever changes.",
    overview_ar: "قصة العالم الأمريكي جيه. روبرت أوبنهايمر ودوره المحوري في تطوير القنبلة الذرية خلال الحرب العالمية الثانية، والتبعات الأخلاقية والنفسية التي لاحقته طوال حياته.",
    overview_en: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II and the profound moral consequences that followed.",
    poster_path: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.5,
    release_date: "2023-07-19",
    runtime: 181,
    original_language: "EN",
    genre_ids: [18, 53],
    director: "Christopher Nolan",
    trailer_youtube_id: "uYPbbksJxIg",
    cast_ids: [2037, 525],
    category: "top_rated",
    gallery: [
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80"
    ]
  },
  {
    id: 157336,
    media_type: "movie",
    title_ar: "بين النجوم (Interstellar)",
    title_en: "Interstellar",
    tagline_ar: "البشرية ولدت على الأرض، ولم يُكتب لها أن تموت هنا.",
    tagline_en: "Mankind was born on Earth. It was never meant to die here.",
    overview_ar: "في مستقبل قريب تواجه فيه الأرض أزمة مناخية وغذائية خانقة، يسافر فريق من المستكشفين عبر ثقب دودي في الفضاء في محاولة لضمان بقاء الجنس البشري.",
    overview_en: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.7,
    release_date: "2014-11-05",
    runtime: 169,
    original_language: "EN",
    genre_ids: [12, 18, 878],
    director: "Christopher Nolan",
    trailer_youtube_id: "zSWdZVtXT7E",
    cast_ids: [525, 1190668],
    category: "top_rated",
    gallery: [
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=900&q=80"
    ]
  },
  {
    id: 27205,
    media_type: "movie",
    title_ar: "استهلال (Inception)",
    title_en: "Inception",
    tagline_ar: "عقلك هو مسرح الجريمة.",
    tagline_en: "Your mind is the scene of the crime.",
    overview_ar: "لص محترف يتخصص في سرقة الأسرار التجارية من أعماق العقل الباطن أثناء حالة الحلم، يُكلَّف بمهمة شبه مستحيلة: زراعة فكرة جديدة داخل عقل أحد الأهداف.",
    overview_en: "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible.",
    poster_path: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.4,
    release_date: "2010-07-15",
    runtime: 148,
    original_language: "EN",
    genre_ids: [28, 878, 53],
    director: "Christopher Nolan",
    trailer_youtube_id: "YoHD9XEInc0",
    cast_ids: [2037, 525],
    category: "trending",
    gallery: [
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80"
    ]
  },
  {
    id: 940551,
    media_type: "movie",
    title_ar: "الرحلة الأخيرة (The Midnight Horizon)",
    title_en: "The Midnight Horizon",
    tagline_ar: "عندما ينتهي الضوء، تبدأ الحقيقة.",
    tagline_en: "When the light fades, truth begins.",
    overview_ar: "دراما خيال علمي مشوقة تدور حول طاقم محطة مراقبة فضائية يكتشف إشارة غامضة تعود من حافة المجموعة الشمسية، مما يجبرهم على إعادة التفكير في تاريخ البشرية.",
    overview_en: "A gripping sci-fi drama following the crew of a deep-space monitoring station who intercept an anomalous signal from the edge of the solar system.",
    poster_path: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.1,
    release_date: "2026-01-12",
    runtime: 134,
    original_language: "EN",
    genre_ids: [878, 53, 18],
    director: "Denis Villeneuve",
    trailer_youtube_id: "Way9Dexny3w",
    cast_ids: [1245, 505710],
    category: "latest",
    gallery: [
      "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80"
    ]
  },
  {
    id: 1022789,
    media_type: "movie",
    title_ar: "أسطورة الساموراي الأخير (Crimson Blade)",
    title_en: "Crimson Blade",
    tagline_ar: "الشرف يُكتب بالصمت.",
    tagline_en: "Honor is written in silence.",
    overview_ar: "في عصر الإقطاع الياباني، يجد محارب وحيد نفسه مضطرًا لحماية قرية نائية من جيش من المرتزقة في معركة سينمائية بصرية مذهلة.",
    overview_en: "In feudal Japan, a lone wandering warrior must defend a secluded mountain village against an advancing warlord in a visually stunning epic.",
    poster_path: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.3,
    release_date: "2026-02-04",
    runtime: 142,
    original_language: "JA",
    genre_ids: [28, 16, 12],
    director: "Makoto Shinkai",
    trailer_youtube_id: "",
    cast_ids: [1190668],
    category: "latest",
    gallery: [
      "https://images.unsplash.com/photo-1513106580091-1d82408b8cd6?auto=format&fit=crop&w=900&q=80"
    ]
  }
];

const SEED_TV = [
  {
    id: 60574,
    media_type: "tv",
    title_ar: "بيكي بلايندرز (Peaky Blinders)",
    title_en: "Peaky Blinders",
    overview_ar: "ملحمة عصابات بريطانية تدور أحداثها في برمنغهام بعد الحرب العالمية الأولى، تركز على عائلة شيلبي الطموحة وزعيمها الذكي والخطير توماس شيلبي.",
    overview_en: "A gangster family epic set in 1900s England, centering on a gang who sew razor blades in the peaks of their caps, and their fierce boss Tommy Shelby.",
    poster_path: "https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.6,
    release_date: "2013-09-12",
    seasons: 6,
    episodes: 36,
    original_language: "EN",
    genre_ids: [80, 18],
    director: "Steven Knight",
    trailer_youtube_id: "oVzVdvGIC7U",
    cast_ids: [2037]
  },
  {
    id: 125988,
    media_type: "tv",
    title_ar: "سايلو (Silo)",
    title_en: "Silo",
    overview_ar: "في مستقبل بائس وسام، يعيش آخر عشرة آلاف شخص على وجه الأرض داخل صومعة ضخمة تحت الأرض تحميهم من العالم الخارجي، لكن لا أحد يعرف لماذا ومتى بُنيت.",
    overview_en: "In a ruined and toxic future, a community exists in a giant underground silo that plunges hundreds of stories deep.",
    poster_path: "https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.2,
    release_date: "2023-05-05",
    seasons: 2,
    episodes: 20,
    original_language: "EN",
    genre_ids: [878, 18, 53],
    director: "Graham Yost",
    trailer_youtube_id: "8ZYhuvIv1pA",
    cast_ids: [1245]
  },
  {
    id: 85552,
    media_type: "tv",
    title_ar: "يوفوريا (Euphoria)",
    title_en: "Euphoria",
    overview_ar: "دراما بصرية جريئة تستكشف حياة مجموعة من الشباب وصراعاتهم مع الهوية، الصداقة، والبحث عن المعنى في عالم معاصر سريع الإيقاع.",
    overview_en: "A visually arresting drama following a group of high school students as they navigate identity, friendship, and love.",
    poster_path: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=600&q=85",
    backdrop_path: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1600&q=85",
    vote_average: 8.3,
    release_date: "2019-06-16",
    seasons: 2,
    episodes: 18,
    original_language: "EN",
    genre_ids: [18],
    director: "Sam Levinson",
    trailer_youtube_id: "cajLoaFl2Zo",
    cast_ids: [505710]
  }
];

const INITIAL_ARTICLES = [
  {
    id: "art-1",
    title_ar: "تحليل بصري: كيف أعاد فيلم Dune: Part Two تعريف سينما الخيال العلمي؟",
    title_en: "Visual Analysis: How Dune: Part Two Redefined Modern Sci-Fi Cinema",
    category_ar: "تحليل سينمائي",
    category_en: "Film Analysis",
    date: "2026-12-10",
    author: "فريق تحرير MANGA CINEMA",
    image: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?auto=format&fit=crop&w=900&q=80",
    excerpt_ar: "قراءة نقدية في استخدام دينيس فيلنوف للمقياس البصري، هندسة الصوت، والإضاءة الطبيعية لخلق عالم صحراوي نابض بالحياة.",
    excerpt_en: "A critical look at Denis Villeneuve's mastery of visual scale, sound design, and natural lighting to build a living desert epic.",
    content_ar: "استطاع فيلم Dune: Part Two أن يحقق المعادلة الصعبة بين ضخامة الإنتاج الهوليوودي والعمق الفني السينمائي. اعتمد المخرج دينيس فيلنوف ومدير التصوير غريغ فريزر على التصوير الحقيقي في الصحراء وتقنيات IMAX لإشعار المشاهد بهيبة الطبيعة وضآلة الإنسان أمامها، مع توظيف موسيقى هانز زيمر كعنصر درامي حي يرفع التوتر في كل مشهد.",
    content_en: "Dune: Part Two achieves the rare balance between blockbuster spectacle and auteur filmmaking. Director Denis Villeneuve and cinematographer Greig Fraser leaned heavily on practical locations and large-format IMAX cameras, paired with Hans Zimmer's visceral score."
  },
  {
    id: "art-2",
    title_ar: "لماذا يظل كريستوفر نولان رائد السرد الزمني في السينما المعاصرة؟",
    title_en: "Why Christopher Nolan Remains the Master of Non-Linear Storytelling",
    category_ar: "مقالات نقدية",
    category_en: "Critical Essays",
    date: "2026-12-04",
    author: "أحمد المنصور",
    image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=900&q=80",
    excerpt_ar: "من Memento إلى Inception وOppenheimer، نستعرض فلسفة نولان في التعامل مع الزمن كأداة درامية وليست مجرد خدعة بصرية.",
    excerpt_en: "From Memento to Inception and Oppenheimer, exploring Nolan's philosophy of treating time as an emotional and structural tool.",
    content_ar: "لا يستخدم كريستوفر نولان تداخل الأزمنة من أجل التعقيد، بل لجعل المشاهد يعيش نفس التوتر النفسي الذي تعيشه الشخصيات. في Interstellar يصبح الزمن حاجزًا عاطفيًا بين الأب وابنته، بينما في Oppenheimer تتحول الخطوط الزمنية المتقاطعة إلى محاكمة أخلاقية وتاريخية متصاعدة.",
    content_en: "Christopher Nolan doesn't bend time merely for puzzle-box appeal; he uses it to align the audience with his protagonists' psychological stakes. In Interstellar, time is a heartbreaking barrier, while in Oppenheimer, dual timelines construct a relentless moral trial."
  },
  {
    id: "art-3",
    title_ar: "أهم 5 معايير تقنية لتحسين سرعة وتجربة مواقع اكتشاف الأفلام",
    title_en: "5 Key Standards for High-Performance Movie Discovery Platforms",
    category_ar: "تكنولوجيا السينما",
    category_en: "Cinema Tech",
    date: "2026-11-28",
    author: "سارة خالد",
    image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80",
    excerpt_ar: "كيف تساهم تقنيات التحميل الكسول للصور (Lazy Loading)، والتخزين المؤقت (Caching)، ودعم RTL في بناء منصة سينمائية سريعة ومؤهلة لمحركات البحث.",
    excerpt_en: "How image lazy loading, smart API caching, and responsive RTL design power fast, SEO-ready film discovery platforms.",
    content_ar: "تعتمد المنصات السينمائية الحديثة على عرض عدد كبير من البوسترات عالية الدقة، لذا فإن تحسين الصور واستخدام طبقة Cache لطلبات API يقلل زمن الاستجابة بشكل هائل ويحسن مؤشرات Core Web Vitals في محركات البحث.",
    content_en: "Modern cinema platforms display dozens of high-resolution posters per page. Combining smart API caching with native lazy loading drastically improves response times and Core Web Vitals."
  }
];

// ============================================================================
// 3. API SERVICE LAYER (TMDB Proxy-Ready with Smart Cache & Error Handling)
// ============================================================================
const apiCache = new Map();
const apiInFlight = new Map();
const API_CACHE_TTL_MS = 5 * 60 * 1000;
const API_CACHE_MAX_ENTRIES = 180;

async function fetchFromTMDB(endpoint, params = {}) {
  const apiBase = import.meta.env.VITE_TMDB_API_BASE || "/api";
  const normalized = String(endpoint).replace(/^\/+|\/+$/g, "");
  const stableParams: Record<string, string> = {};
  Object.keys(params).sort().forEach((key) => { const value = params[key]; if (value !== undefined && value !== null && value !== "") stableParams[key] = String(value); });
  const query = new URLSearchParams(stableParams).toString();
  const cacheKey = normalized + "?" + query;
  const cached = apiCache.get(cacheKey);
  if (cached && Date.now() - cached.savedAt < API_CACHE_TTL_MS) return cached.data;
  if (cached) apiCache.delete(cacheKey);
  if (apiInFlight.has(cacheKey)) return apiInFlight.get(cacheKey);
  const request = (async () => {
    try {
      const response = await fetch(apiBase + "/tmdb/" + normalized + (query ? "?" + query : ""), { signal: AbortSignal.timeout(10000), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("TMDB proxy HTTP " + response.status);
      const data = await response.json();
      if (!data || typeof data !== "object") throw new Error("Invalid TMDB response");
      apiCache.set(cacheKey, { data, savedAt: Date.now() });
      if (apiCache.size > API_CACHE_MAX_ENTRIES) { const oldestKey = apiCache.keys().next().value; if (oldestKey) apiCache.delete(oldestKey); }
      return data;
    } catch (err) {
      console.warn("TMDB request failed; using fallback catalog.", err instanceof Error ? err.message : "unknown error");
      return null;
    } finally { apiInFlight.delete(cacheKey); }
  })();
  apiInFlight.set(cacheKey, request);
  return request;
}

function mapTMDBMedia(item, mediaType, language, category = "popular") {
  const isTV = mediaType === "tv";
  const title = isTV ? (item.name || item.original_name || "") : (item.title || item.original_title || "");
  const originalTitle = isTV ? (item.original_name || item.name || title) : (item.original_title || item.title || title);
  const overview = item.overview || "";
  const poster = item.poster_path ? `https://image.tmdb.org/t/p/w342${item.poster_path}` : "/images/poster-fallback.svg";
  const backdrop = item.backdrop_path ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}` : "/images/backdrop-fallback.svg";
  return {
    id: item.id, media_type: mediaType,
    title_ar: language === "ar" ? title : originalTitle,
    title_en: language === "en" ? title : originalTitle,
    overview_ar: overview || "لا يتوفر وصف حاليًا.", overview_en: overview || "No overview available.",
    poster_path: poster, backdrop_path: backdrop, vote_average: Number(item.vote_average || 0),
    release_date: (isTV ? item.first_air_date : item.release_date) || "",
    original_language: (item.original_language || "en").toUpperCase(), genre_ids: item.genre_ids || [],
    category, trailer_youtube_id: "", cast_ids: [], runtime: null,
    seasons: item.number_of_seasons || null, episodes: item.number_of_episodes || null
  };
}

// ============================================================================
// 4. REUSABLE UI COMPONENTS
// ============================================================================

// AdSense integration remains fail-closed until approval, real slots and a certified CMP are configured.
const AdSlot = ({ settings, slotName, t }) => {
  const client = import.meta.env.VITE_ADSENSE_CLIENT || "";
  const cmpReady = import.meta.env.VITE_ADSENSE_CMP_READY === "true";
  const adsApproved = import.meta.env.VITE_ADSENSE_ENABLED === "true";
  const slot = import.meta.env.VITE_ADSENSE_SLOT_ARTICLE || "";
  const ready = Boolean(adsApproved && settings.adsEnabled && client.startsWith("ca-pub-") && slot && cmpReady);

  useEffect(() => {
    if (!ready) return;
    let script = document.querySelector<HTMLScriptElement>('script[data-manga-adsense="true"]');
    if (!script) {
      script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.dataset.mangaAdsense = "true";
      script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
      document.head.appendChild(script);
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch (error) {
      console.warn("AdSense slot initialization was deferred.");
    }
  }, [ready, client, slot]);

  if (!adsApproved || !settings.adsEnabled) return null;
  if (!ready) {
    return (
      <div className="w-full my-8 px-4 sm:px-0">
        <div className="max-w-5xl mx-auto rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-4 text-center">
          <span className="inline-block text-[10px] tracking-widest uppercase text-zinc-500 mb-1">{t.ads.placeholderLabel} • {slotName}</span>
          <p className="text-xs text-zinc-500 py-2">{t.ads.disabledNote}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="w-full my-8 px-4 sm:px-0">
      <div className="max-w-5xl mx-auto overflow-hidden">
        <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={client} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      </div>
    </div>
  );
};

// Poster Card Component
const MediaCard = ({ item, lang, onOpen, isWishlisted, onToggleWatchlist }) => {
  const title = lang === "ar" ? item.title_ar : item.title_en;
  const isTV = item.media_type === "tv";

  return (
    <article
      className="group relative flex flex-col rounded-2xl overflow-hidden bg-zinc-900/80 border border-zinc-800/80 hover:border-amber-500/50 transition-all duration-300 hover:-translate-y-1.5 shadow-lg hover:shadow-amber-500/10 cursor-pointer"
      onClick={() => onOpen(item)}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-800">
        <img
          src={item.poster_path || "/images/poster-fallback.svg"}
          alt={title}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-black/20 opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Rating Badge */}
        <div className="absolute top-3 start-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-amber-500/30 text-amber-400 text-xs font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-400" />
          <span>{item.vote_average ? item.vote_average.toFixed(1) : "N/A"}</span>
        </div>

        {/* Media Type Badge */}
        <div className="absolute top-3 end-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(item);
            }}
            aria-label="Toggle Watchlist"
            className={`p-2 rounded-full backdrop-blur-md border transition-colors ${
              isWishlisted
                ? "bg-red-600/90 border-red-400 text-white"
                : "bg-black/60 border-zinc-700 text-zinc-300 hover:text-amber-400 hover:border-amber-500/50"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-white" : ""}`} />
          </button>
        </div>

        {/* Hover Overlay CTA */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-[11px] text-zinc-300">
          <span className="px-2 py-0.5 rounded bg-zinc-950/80 border border-zinc-700/80 font-medium">
            {isTV ? (lang === "ar" ? "مسلسل" : "TV") : (lang === "ar" ? "فيلم" : "Movie")}
          </span>
          <span className="font-mono">{item.release_date?.slice(0, 4) || "2026"}</span>
        </div>
      </div>

      <div className="p-3.5 flex flex-col gap-1 flex-1 justify-between">
        <h3 className="text-sm font-bold text-zinc-100 line-clamp-1 group-hover:text-amber-400 transition-colors">
          {title}
        </h3>
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <span>{item.original_language || "EN"}</span>
          {item.runtime ? (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {item.runtime}m
            </span>
          ) : item.seasons ? (
            <span>{item.seasons} {lang === "ar" ? "مواسم" : "Seasons"}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
};

// Skeleton Loading Placeholder
const SkeletonRow = () => (
  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
    {[...Array(6)].map((_, i) => (
      <div key={i} className="rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 animate-pulse">
        <div className="aspect-[2/3] bg-zinc-800" />
        <div className="p-3 space-y-2">
          <div className="h-3.5 bg-zinc-800 rounded w-3/4" />
          <div className="h-2.5 bg-zinc-800 rounded w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

// YouTube Embed Modal: create the iframe only after a valid trailer is found.
const TrailerModal = ({ trailerId, title, onClose, t, loading, error, lang }) => {
  const playerRef = useRef(null);
  useEffect(() => () => {
    if (playerRef.current) playerRef.current.src = "about:blank";
  }, []);
  if (!loading && !trailerId && !error) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-6 animate-fadeIn" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="relative w-full max-w-5xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-zinc-800 bg-zinc-900/80">
          <div className="min-w-0 flex items-center gap-2.5 text-amber-400 font-bold text-sm sm:text-base">
            <Play className="w-4 h-4 shrink-0 fill-amber-400" />
            <span className="truncate">{title}</span>
          </div>
          <button onClick={onClose} className="shrink-0 p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors" aria-label={lang === "ar" ? "إغلاق مشغل التريلر" : "Close trailer"}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="relative aspect-video w-full bg-black flex items-center justify-center">
          {loading ? (
            <div className="text-center p-8">
              <RefreshCw className="w-10 h-10 text-amber-400 mx-auto mb-4 animate-spin" />
              <p className="text-zinc-200 font-semibold">{lang === "ar" ? "بنبحث عن التريلر الرسمي..." : "Finding the official trailer..."}</p>
            </div>
          ) : trailerId ? (
            <iframe ref={playerRef} className="absolute inset-0 w-full h-full" src={"https://www.youtube-nocookie.com/embed/" + trailerId + "?autoplay=1&rel=0&modestbranding=1"} title={title} frameBorder="0" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
          ) : (
            <div className="text-center p-8 max-w-md">
              <Film className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-300 font-medium">{t.details.noTrailer}</p>
              <p className="text-xs text-zinc-500 mt-2">{lang === "ar" ? "جرّب مرة أخرى لاحقًا، فبعض الأعمال لا تملك تريلر متاحًا على YouTube." : "Try again later. Some titles do not have an available YouTube trailer."}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  const [lang, setLang] = useState("ar");
  const [route, setRoute] = useState(() => {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const page = path.split("/").filter(Boolean)[0] || "home";
    if (page === "article") return "article";
    const publicRoutes = ["home", "movies", "tv", "people", "news", "watchlist", "about", "contact", "privacy", "terms", "dmca", "credits"];
    return publicRoutes.includes(page) ? page : "home";
  }); // URL-aware public routes
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilter, setSearchFilter] = useState("all");
  const [activeGenre, setActiveGenre] = useState(null);

  const [trailerModal, setTrailerModal] = useState({ open: false, id: null, title: "", loading: false, error: false });
  const trailerRequestRef = useRef(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [liveCatalog, setLiveCatalog] = useState([]);
  const [liveTV, setLiveTV] = useState([]);
  const [moviePage, setMoviePage] = useState(1);
  const [tvPage, setTvPage] = useState(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [remoteSearch, setRemoteSearch] = useState({ movies: [], tv: [], people: [] });

  // Watchlist persisted in localStorage
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem("manga_cinema_watchlist");
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object" && (typeof item.id === "string" || typeof item.id === "number")) : [];
    } catch {
      return [];
    }
  });

  // Site Settings & AdSense & API Config (persisted in localStorage)
  const [siteSettings, setSiteSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("manga_cinema_settings");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") { delete parsed.tmdbApiKey; if (!parsed.contactEmail || parsed.contactEmail.endsWith(".example")) parsed.contactEmail = "mahmmedk2001@gmail.com"; parsed.heroAutoRotate ??= true; parsed.heroIntervalSeconds ??= 7; parsed.siteTagline ??= "Your cinematic story starts here"; parsed.accentTheme ??= "teal"; }
        return parsed;
      }
      return {
            adsEnabled: false,
            publisherId: "", // Empty placeholder by default for AdSense compliance
            seoTitle: "MANGA CINEMA - اكتشف أحدث الأفلام والمسلسلات والنجوم",
            contactEmail: "mahmmedk2001@gmail.com", heroAutoRotate: true, heroIntervalSeconds: 7, siteTagline: "Your cinematic story starts here", accentTheme: "teal"
          };
    } catch {
      return {
        adsEnabled: false,
        publisherId: "",
        seoTitle: "MANGA CINEMA",
        contactEmail: "mahmmedk2001@gmail.com"
      };
    }
  });

  const [articles, setArticles] = useState(INITIAL_ARTICLES);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [firebaseClient, setFirebaseClient] = useState(null);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminTab, setAdminTab] = useState("overview");
  const [saveToast, setSaveToast] = useState("");

  // New Article Form State
  const [newArticleTitle, setNewArticleTitle] = useState("");
  const [newArticleExcerpt, setNewArticleExcerpt] = useState("");

  // Contact Form State
  const [contactSent, setContactSent] = useState(false);

  const t = TRANSLATIONS[lang];
  const isRTL = lang === "ar";

  // Sync document direction & language
  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    const routeTitle = route === "home" ? (lang === "ar" ? "اكتشف الأفلام والمسلسلات" : "Discover Movies & TV") :
      route === "movies" ? t.nav.movies : route === "tv" ? t.nav.tv :
      route === "people" ? t.nav.people : route === "news" ? t.nav.news :
      route === "article" && selectedArticle ? (lang === "ar" ? selectedArticle.title_ar : selectedArticle.title_en) :
      route === "detail" && selectedItem ? (lang === "ar" ? selectedItem.title_ar : selectedItem.title_en) :
      route === "person" && selectedPerson ? (lang === "ar" ? selectedPerson.name_ar : selectedPerson.name) : t.brand;
    document.title = routeTitle + " | MANGA CINEMA";
    const routeDescriptions = lang === "ar" ? {
      home: "اكتشف أفلامًا ومسلسلات جديدة، تعرّف على النجوم، وشاهد التريلرات الرسمية واقرأ مقالات سينمائية أصلية.",
      movies: "استكشف كتالوج الأفلام وتصفّح الأعمال حسب النوع والتقييم، مع معلومات وتريلرات رسمية.",
      tv: "اكتشف المسلسلات وتعرّف على تفاصيلها وطاقم العمل والتريلرات المتاحة.",
      people: "تعرّف على ممثلي وصنّاع السينما واكتشف الأعمال المرتبطة بهم.",
      news: "اقرأ مقالات MANGA CINEMA الأصلية عن السينما وصناعة الأفلام وتجربة المشاهدة.",
      about: "اعرف قصة MANGA CINEMA ومصادر معلومات الأفلام والمسلسلات وسياسة حقوق النشر.",
      contact: "تواصل مع فريق MANGA CINEMA للاستفسارات والاقتراحات وطلبات حقوق النشر.",
      privacy: "اقرأ سياسة الخصوصية وملفات الارتباط وخيارات الخصوصية في MANGA CINEMA.",
      terms: "راجع شروط استخدام منصة MANGA CINEMA وحدود المحتوى والخدمات المقدمة.",
      dmca: "أرسل بلاغًا عن حقوق نشر أو طلب إزالة محتوى إلى MANGA CINEMA.",
      credits: "مصادر البيانات والاعتمادات المستخدمة في منصة MANGA CINEMA.",
      article: selectedArticle?.excerpt_ar || "مقال سينمائي من فريق تحرير MANGA CINEMA."
    } : {
      home: "Discover movies and TV shows, explore cast, watch official trailers, and read original cinema articles.",
      movies: "Explore the movie catalog by genre and rating, with film details and available official trailers.",
      tv: "Discover TV shows, review series details and cast, and find available official trailers.",
      people: "Explore cinema cast and creators and discover the titles connected to them.",
      news: "Read original MANGA CINEMA articles about film craft, cinema technology, and movie discovery.",
      about: "Learn about MANGA CINEMA, its catalog sources, and its copyright practices.",
      contact: "Contact MANGA CINEMA with questions, suggestions, or copyright requests.",
      privacy: "Read the MANGA CINEMA privacy, cookie, and privacy-choice information.",
      terms: "Review the MANGA CINEMA terms of use and the limits of its services.",
      dmca: "Send a copyright notice or content removal request to MANGA CINEMA.",
      credits: "Review the data sources and credits used by MANGA CINEMA.",
      article: selectedArticle?.excerpt_en || "A cinema article from the MANGA CINEMA editorial team."
    };
    const description = routeDescriptions[route] || routeDescriptions.home;
    let descriptionTag = document.querySelector('meta[name="description"]');
    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.setAttribute("name", "description");
      document.head.appendChild(descriptionTag);
    }
    descriptionTag.setAttribute("content", description);
    const robotsTag = document.querySelector('meta[name="robots"]');
    if (robotsTag) robotsTag.setAttribute("content", route === "admin" || route === "watchlist" ? "noindex,nofollow" : "index,follow,max-image-preview:large");
    const canonicalPath = route === "article" && selectedArticle
      ? "/article/" + encodeURIComponent(String(selectedArticle.id))
      : route === "home" || route === "detail" || route === "person" ? "/" : "/" + route;
    const canonicalUrl = "https://manga-cinema.vercel.app" + canonicalPath;
    let canonicalTag = document.querySelector('link[rel="canonical"]');
    if (!canonicalTag) {
      canonicalTag = document.createElement("link");
      canonicalTag.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.setAttribute("href", canonicalUrl);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute("content", canonicalUrl);
    const ogType = document.querySelector('meta[property="og:type"]');
    if (ogType) ogType.setAttribute("content", route === "article" && selectedArticle ? "article" : "website");
    const ogImage = document.querySelector('meta[property="og:image"]');
    const articleImage = route === "article" && selectedArticle ? selectedArticle.image : null;
    if (ogImage && articleImage) ogImage.setAttribute("content", articleImage);
    let articleSchema = document.querySelector<HTMLScriptElement>('script[data-manga-article-schema="true"]');
    if (route === "article" && selectedArticle) {
      if (!articleSchema) {
        articleSchema = document.createElement("script");
        articleSchema.type = "application/ld+json";
        articleSchema.dataset.mangaArticleSchema = "true";
        document.head.appendChild(articleSchema);
      }
      articleSchema.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: lang === "ar" ? selectedArticle.title_ar : selectedArticle.title_en,
        description: description,
        datePublished: selectedArticle.date,
        author: { "@type": "Organization", name: selectedArticle.author || "MANGA CINEMA Editorial" },
        publisher: { "@type": "Organization", name: "MANGA CINEMA", url: "https://manga-cinema.vercel.app/" },
        mainEntityOfPage: canonicalUrl,
        ...(articleImage ? { image: articleImage } : {})
      });
    } else if (articleSchema) articleSchema.remove();
  }, [lang, isRTL, route, selectedItem, selectedPerson, selectedArticle, t.brand, t.nav]);

  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_watchlist", JSON.stringify(watchlist));
    } catch {}
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_settings", JSON.stringify(siteSettings));
    } catch {}
  }, [siteSettings]);

  useEffect(() => {
    const handleImageError = (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === "true") return;
      image.dataset.fallbackApplied = "true";
      const wideImage = image.classList.contains("aspect-video") || image.classList.contains("absolute");
      image.src = wideImage ? "/images/backdrop-fallback.svg" : "/images/poster-fallback.svg";
    };
    document.addEventListener("error", handleImageError, true);
    return () => document.removeEventListener("error", handleImageError, true);
  }, []);

  useEffect(() => {
    if (!firebaseConfigured) return;
    let active = true;
    let unsubscribe = () => {};
    import("./firebase").then(async (fb) => {
      if (!active) return;
      setFirebaseClient(fb);
      if (fb.auth) {
        unsubscribe = fb.onAuthStateChanged(fb.auth, async (user) => {
          if (!user) {
            setAdminAuthenticated(false);
            return;
          }
          try {
            const token = await fb.getIdTokenResult(user, true);
            const allowed = token.claims.admin === true;
            setAdminAuthenticated(allowed);
            if (!allowed) await fb.signOut(fb.auth);
          } catch {
            setAdminAuthenticated(false);
          }
        });
      }
      if (fb.db) {
        try {
          // Keep legacy documents even when they do not contain createdAt.
          const articleQuery = fb.query(fb.collection(fb.db, "articles"), fb.limit(30));
          const snapshot = await fb.getDocs(articleQuery);
          const remoteArticles = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          const mergedArticles = [...remoteArticles, ...INITIAL_ARTICLES].reduce((unique, article) => {
            if (!unique.some((item) => String(item.id) === String(article.id))) unique.push(article);
            return unique;
          }, [] as any[]);
          mergedArticles.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
          if (active) setArticles(mergedArticles);
        } catch (error) {
          console.warn("Firestore articles unavailable; using local editorial fallback.", error?.code || error?.message || "unknown error");
          if (active) setArticles(INITIAL_ARTICLES);
        }
      }
    }).catch(() => console.warn("Firebase client could not be loaded."));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Pull several live TMDB collections at startup so the catalog is not limited to a single row.
  useEffect(() => {
    let active = true;
    async function syncLiveTMDB() {
      setIsLoading(true);
      const language = lang === "ar" ? "ar-SA" : "en-US";
      const [trending, nowPlaying, popular, topRated, popularTV] = await Promise.all([
        fetchFromTMDB("trending/movie/week", { language, page: 1 }),
        fetchFromTMDB("movie/now_playing", { language, page: 1, region: "US" }),
        fetchFromTMDB("movie/popular", { language, page: 1 }),
        fetchFromTMDB("movie/top_rated", { language, page: 1 }),
        fetchFromTMDB("tv/popular", { language, page: 1 })
      ]);
      if (active) {
        const collections = [
          ...(trending?.results || []).map((item) => mapTMDBMedia(item, "movie", lang, "trending")),
          ...(nowPlaying?.results || []).map((item) => mapTMDBMedia(item, "movie", lang, "latest")),
          ...(popular?.results || []).map((item) => mapTMDBMedia(item, "movie", lang, "popular")),
          ...(topRated?.results || []).map((item) => mapTMDBMedia(item, "movie", lang, "top_rated"))
        ];
        const uniqueMovies = [...new Map(collections.map((item) => [item.id, item])).values()];
        if (uniqueMovies.length) setLiveCatalog(uniqueMovies);
        const tvItems = (popularTV?.results || []).map((item) => mapTMDBMedia(item, "tv", lang, "popular"));
        if (tvItems.length) setLiveTV(tvItems);
        setMoviePage(1);
        setTvPage(1);
      }
      if (active) setIsLoading(false);
    }
    syncLiveTMDB();
    return () => { active = false; };
  }, [lang]);

  // Live search across movies, series and people.
  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) { setRemoteSearch({ movies: [], tv: [], people: [] }); return; }
    let active = true;
    const timer = setTimeout(async () => {
      const data = await fetchFromTMDB("search/multi", { language: lang === "ar" ? "ar-SA" : "en-US", query, page: 1, include_adult: "false" });
      if (!active || !Array.isArray(data?.results)) return;
      const results = data.results.filter((item) => ["movie", "tv", "person"].includes(item.media_type));
      setRemoteSearch({
        movies: results.filter((item) => item.media_type === "movie").map((item) => mapTMDBMedia(item, "movie", lang, "search")),
        tv: results.filter((item) => item.media_type === "tv").map((item) => mapTMDBMedia(item, "tv", lang, "search")),
        people: results.filter((item) => item.media_type === "person").map((item) => ({ id: item.id, name: item.name || "", name_ar: item.name || "", role: "Cast", role_ar: "ممثل", profile_path: item.profile_path ? "https://image.tmdb.org/t/p/w500" + item.profile_path : "/images/poster-fallback.svg", birthday: "", birthplace: "", biography_ar: "", biography_en: "" }))
      });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [searchQuery, lang]);

  const loadMore = async (type) => {
    const isTV = type === "tv";
    const nextPage = (isTV ? tvPage : moviePage) + 1;
    setIsLoadingMore(true);
    const data = await fetchFromTMDB(isTV ? "tv/popular" : "movie/popular", { language: lang === "ar" ? "ar-SA" : "en-US", page: nextPage });
    if (Array.isArray(data?.results) && data.results.length) {
      const mapped = data.results.map((item) => mapTMDBMedia(item, isTV ? "tv" : "movie", lang, "popular"));
      if (isTV) { setLiveTV((previous) => [...new Map([...previous, ...mapped].map((item) => [item.id, item])).values()]); setTvPage(nextPage); }
      else { setLiveCatalog((previous) => [...new Map([...previous, ...mapped].map((item) => [item.id, item])).values()]); setMoviePage(nextPage); }
    }
    setIsLoadingMore(false);
  };

  // Combined Catalog
  const allMovies = useMemo(() => (liveCatalog.length > 0 ? liveCatalog : SEED_MOVIES), [liveCatalog]);
  const allTV = useMemo(() => (liveTV.length > 0 ? liveTV : SEED_TV), [liveTV]);
  const allMedia = useMemo(() => [...allMovies, ...allTV], [allMovies, allTV]);

  const heroMovies = useMemo(() => { const candidates = allMovies.filter((movie) => movie.backdrop_path && movie.title_en); return (candidates.length ? candidates : SEED_MOVIES).slice(0, 8); }, [allMovies]);
  const [heroIndex, setHeroIndex] = useState(0);
  useEffect(() => { setHeroIndex(0); }, [heroMovies.length]);
  useEffect(() => {
    if (!siteSettings.heroAutoRotate || heroMovies.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setHeroIndex((current) => (current + 1) % heroMovies.length), Math.max(4, Number(siteSettings.heroIntervalSeconds) || 7) * 1000);
    return () => window.clearInterval(timer);
  }, [heroMovies.length, siteSettings.heroAutoRotate, siteSettings.heroIntervalSeconds]);
  const heroMovie = heroMovies[heroIndex % heroMovies.length] || SEED_MOVIES[0];

  const filteredByGenre = useMemo(() => {
    if (!activeGenre) return allMovies;
    return allMovies.filter((m) => m.genre_ids?.includes(activeGenre));
  }, [allMovies, activeGenre]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { movies: [], tv: [], people: [] };
    const localMovies = allMovies.filter((item) => (item.title_ar || "").toLowerCase().includes(q) || (item.title_en || "").toLowerCase().includes(q));
    const localTV = allTV.filter((item) => (item.title_ar || "").toLowerCase().includes(q) || (item.title_en || "").toLowerCase().includes(q));
    const localPeople = SEED_PEOPLE.filter((item) => item.name.toLowerCase().includes(q) || item.name_ar.toLowerCase().includes(q));
    return {
      movies: [...new Map([...remoteSearch.movies, ...localMovies].map((item) => [item.id, item])).values()],
      tv: [...new Map([...remoteSearch.tv, ...localTV].map((item) => [item.id, item])).values()],
      people: [...new Map([...remoteSearch.people, ...localPeople].map((item) => [item.id, item])).values()]
    };
  }, [searchQuery, allMovies, allTV, remoteSearch]);

  const toggleWatchlist = (item) => {
    setWatchlist((prev) => {
      const exists = prev.some((x) => x.id === item.id && x.media_type === item.media_type);
      if (exists) return prev.filter((x) => !(x.id === item.id && x.media_type === item.media_type));
      return [item, ...prev];
    });
  };

  const isWishlisted = (item) =>
    watchlist.some((x) => x.id === item.id && x.media_type === item.media_type);

  const openDetail = (item) => {
    setSelectedItem(item);
    setRoute("detail");
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPerson = (person) => {
    setSelectedPerson(person);
    setRoute("person");
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openArticle = (article) => {
    setSelectedArticle(article);
    const path = "/article/" + encodeURIComponent(String(article.id));
    if (window.location.pathname !== path) window.history.pushState({ route: "article", articleId: article.id }, "", path);
    setRoute("article");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (route !== "article" || selectedArticle) return;
    const articleId = decodeURIComponent(window.location.pathname.split("/").filter(Boolean)[1] || "");
    if (!articleId) return;
    const article = articles.find((item) => String(item.id) === articleId);
    if (article) setSelectedArticle(article);
  }, [route, selectedArticle, articles]);

  useEffect(() => {
    const handleRoutePop = () => {
      const parts = window.location.pathname.replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
      const page = parts[0] || "home";
      const publicRoutes = ["home", "movies", "tv", "people", "news", "watchlist", "about", "contact", "privacy", "terms", "dmca", "credits"];
      closeTrailer();
      setSettingsOpen(false);
      if (page === "article") {
        const articleId = decodeURIComponent(parts[1] || "");
        setSelectedArticle(articles.find((item) => String(item.id) === articleId) || null);
        setRoute("article");
        return;
      }
      setRoute(publicRoutes.includes(page) ? page : "home");
    };
    window.addEventListener("popstate", handleRoutePop);
    return () => window.removeEventListener("popstate", handleRoutePop);
  }, [articles]);
  const navigate = (target) => {
    closeTrailer();
    setSettingsOpen(false);
    const publicRoutes = ["home", "movies", "tv", "people", "news", "watchlist", "about", "contact", "privacy", "terms", "dmca", "credits"];
    const nextPath = publicRoutes.includes(target) && target !== "home" ? "/" + target : "/";
    if (window.location.pathname !== nextPath) window.history.pushState({ route: target }, "", nextPath);
    setRoute(target);
    setSearchQuery("");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(""), 3000);
  };

  const closeTrailer = () => {
    trailerRequestRef.current += 1;
    setTrailerModal({ open: false, id: null, title: "", loading: false, error: false });
  };

  useEffect(() => {
    if (!trailerModal.open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeTrailer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [trailerModal.open]);

  const openTrailer = async (item) => {
    const requestId = ++trailerRequestRef.current;
    const title = lang === "ar" ? item.title_ar : item.title_en;
    const mediaType = item.media_type === "tv" ? "tv" : "movie";
    setTrailerModal({ open: true, id: null, title, loading: true, error: false });
    let videos = [];
    const languages = lang === "ar" ? ["ar-SA", "en-US"] : ["en-US", "ar-SA"];
    try {
      for (const language of languages) {
        const response = await fetchFromTMDB(mediaType + "/" + item.id + "/videos", { language });
        const found = Array.isArray(response?.results) ? response.results : [];
        videos = found.filter((video) =>
          video.site === "YouTube" &&
          /^[A-Za-z0-9_-]{6,}$/.test(video.key || "") &&
          ["Trailer", "Teaser"].includes(video.type)
        );
        if (videos.length) break;
      }
    } catch (error) {
      console.warn("Trailer lookup failed:", error instanceof Error ? error.message : "unknown error");
    }
    videos.sort((a, b) => {
      const score = (video) => (video.type === "Trailer" ? 4 : 0) + (video.official ? 2 : 0) + (video.iso_639_1 === "en" ? 1 : 0);
      return score(b) - score(a);
    });
    const trailerId = videos[0]?.key || (/^[A-Za-z0-9_-]{6,}$/.test(item.trailer_youtube_id || "") ? item.trailer_youtube_id : null);
    if (requestId !== trailerRequestRef.current) return;
    setTrailerModal({ open: true, id: trailerId, title, loading: false, error: !trailerId });
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (!firebaseConfigured) {
      setAdminError(lang === "ar"
        ? "إعداد Firebase غير مكتمل. أضف بيانات Web App في ملف .env ثم أعد تشغيل الموقع."
        : "Firebase is not configured. Add the Firebase Web App settings to .env and restart.");
      return;
    }
    try {
      const fb = firebaseClient || await import("./firebase");
      if (!fb.auth) throw new Error("Firebase auth is unavailable");
      const result = await fb.signInWithPopup(fb.auth, fb.googleProvider);
      const token = await fb.getIdTokenResult(result.user, true);
      if (token.claims.admin !== true) {
        await fb.signOut(fb.auth);
        setAdminAuthenticated(false);
        setAdminError(lang === "ar"
          ? "تم تسجيل الدخول، لكن هذا الحساب ليس لديه صلاحية مدير."
          : "Signed in, but this account does not have the admin permission.");
        return;
      }
      setAdminAuthenticated(true);
      setAdminError("");
    } catch (error) {
      const authCode = typeof error?.code === "string" ? error.code : "unknown";
      const authMessage = typeof error?.message === "string" ? error.message.slice(0, 180) : "No additional details";
      console.warn("MANGA CINEMA Firebase sign-in failed:", { code: authCode, message: authMessage });
      setAdminError(lang === "ar"
        ? "خطأ: " + authCode + " | " + authMessage
        : "Error: " + authCode + " | " + authMessage);
    }
  };

  const handleAddArticle = async (e) => {
    e.preventDefault();
    if (!newArticleTitle.trim()) return;
    const newArt = {
      id: `art-${Date.now()}`,
      title_ar: newArticleTitle,
      title_en: newArticleTitle,
      category_ar: "مقال تحريري",
      category_en: "Editorial",
      date: new Date().toISOString().slice(0, 10),
      author: "Admin",
      image: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80",
      excerpt_ar: newArticleExcerpt || "مقال سينمائي جديد تمت إضافته من لوحة الإدارة.",
      excerpt_en: newArticleExcerpt || "New editorial piece added from the admin dashboard.",
      content_ar: newArticleExcerpt || "محتوى المقال الكامل...",
      content_en: newArticleExcerpt || "Full article content..."
    };
    const fb = firebaseClient || (firebaseConfigured ? await import("./firebase") : null);
    if (!fb?.db || !adminAuthenticated) {
      showToast(lang === "ar" ? "النشر يحتاج اتصال Firebase وصلاحية مدير." : "Publishing requires Firebase and admin access.");
      return;
    }
    try {
      const savedRef = await fb.addDoc(fb.collection(fb.db, "articles"), { ...newArt, createdAt: fb.serverTimestamp() });
      const savedArticle = { ...newArt, id: savedRef.id };
      setArticles((prev) => [savedArticle, ...prev]);
      setNewArticleTitle("");
      setNewArticleExcerpt("");
      showToast(t.common.savedSuccess);
    } catch {
      showToast(lang === "ar" ? "تعذر حفظ المقال في قاعدة البيانات." : "Could not save the article to Firestore.");
    }
  };

  const handleDeleteArticle = async (article) => {
    if (!adminAuthenticated) return;
    try {
      if (!String(article.id).startsWith("art-")) {
        const fb = firebaseClient || await import("./firebase");
        if (!fb.db) throw new Error("Firestore is unavailable");
        await fb.deleteDoc(fb.doc(fb.db, "articles", article.id));
      }
      setArticles((prev) => prev.filter((item) => item.id !== article.id));
      showToast(lang === "ar" ? "تم حذف المقال." : "Article deleted.");
    } catch {
      showToast(lang === "ar" ? "تعذر حذف المقال من قاعدة البيانات." : "Could not delete the article from Firestore.");
    }
  };

  // ============================================================================
  // 6. VIEW RENDERERS
  // ============================================================================

  const renderHome = () => (
    <div className="space-y-14 pb-16">
      {/* CINEMATIC HERO SECTION */}
        <section className="relative min-h-[78vh] w-full flex items-end overflow-hidden mc-hero" aria-roledescription="carousel" aria-label={lang === "ar" ? "أفلام مميزة" : "Featured titles"}>
        <div className="mc-hero-ambient" aria-hidden="true" />
        <img
          key={heroMovie.id}
          src={heroMovie.backdrop_path || "/images/backdrop-fallback.svg"}
          alt={lang === "ar" ? heroMovie.title_ar : heroMovie.title_en}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center mc-hero-image"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/60 to-black/30" />
        <div className={`absolute inset-0 bg-gradient-to-${isRTL ? "l" : "r"} from-[#09090b]/90 via-[#09090b]/40 to-transparent`} />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16 pt-32">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-xs font-bold tracking-wide backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.hero.featured}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight drop-shadow-lg">
              {lang === "ar" ? heroMovie.title_ar : heroMovie.title_en}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300 font-medium">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                <Star className="w-4 h-4 fill-amber-400" />
                {heroMovie.vote_average.toFixed(1)}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-zinc-400" />
                {heroMovie.release_date?.slice(0, 4)}
              </span>
              {heroMovie.runtime && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-zinc-400" />
                  {heroMovie.runtime} {t.details.minutes}
                </span>
              )}
              <span className="px-2 py-0.5 rounded bg-zinc-800/80 border border-zinc-700 text-xs">
                {heroMovie.original_language}
              </span>
            </div>

            <p className="text-zinc-300 text-base sm:text-lg leading-relaxed line-clamp-3">
              {lang === "ar" ? heroMovie.overview_ar : heroMovie.overview_en}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => openTrailer(heroMovie)}
                className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold transition-all shadow-lg shadow-amber-500/25 hover:scale-[1.02]"
              >
                <Play className="w-5 h-5 fill-zinc-950" />
                <span>{t.hero.watchTrailer}</span>
              </button>

              <button
                onClick={() => openDetail(heroMovie)}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-zinc-800/80 hover:bg-zinc-700/80 text-white border border-zinc-700 font-semibold backdrop-blur-md transition-all"
              >
                <Info className="w-4 h-4" />
                <span>{t.hero.details}</span>
              </button>

              <button
                onClick={() => toggleWatchlist(heroMovie)}
                className={`flex items-center gap-2 px-5 py-3.5 rounded-xl border font-semibold backdrop-blur-md transition-all ${
                  isWishlisted(heroMovie)
                    ? "bg-red-600/20 border-red-500 text-red-400"
                    : "bg-zinc-900/60 border-zinc-700 text-zinc-200 hover:border-amber-500/50"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted(heroMovie) ? "fill-red-500 text-red-500" : ""}`} />
                <span>{isWishlisted(heroMovie) ? t.hero.inWatchlist : t.hero.addToWatchlist}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mc-hero-navigation" dir="ltr">
          <div className="mc-hero-pagination" role="group" aria-label={lang === "ar" ? "اختيار الفيلم المميز" : "Choose featured title"}>
            {heroMovies.map((movie, index) => (
              <button key={movie.id} type="button" className={`mc-hero-dot ${index === heroIndex ? "is-active" : ""}`} onClick={() => setHeroIndex(index)} aria-label={lang === "ar" ? `عرض ${movie.title_ar}` : `Show ${movie.title_en}`} aria-current={index === heroIndex ? "true" : undefined}><span /></button>
            ))}
          </div>
          <div className="mc-hero-count"><span>{String(heroIndex + 1).padStart(2, "0")}</span><i />{String(heroMovies.length).padStart(2, "0")}</div>
          <div className="mc-hero-arrows">
            <button type="button" onClick={() => setHeroIndex((heroIndex - 1 + heroMovies.length) % heroMovies.length)} aria-label={lang === "ar" ? "الفيلم السابق" : "Previous featured title"}><ChevronLeft /></button>
            <button type="button" onClick={() => setHeroIndex((heroIndex + 1) % heroMovies.length)} aria-label={lang === "ar" ? "الفيلم التالي" : "Next featured title"}><ChevronRight /></button>
          </div>
        </div>
      </section>

      {/* GENRE FILTER CHIPS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <span className="w-1.5 h-6 rounded-full bg-amber-500" />
            {t.sections.genres}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setActiveGenre(null)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
              activeGenre === null
                ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-md shadow-amber-500/20"
                : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-amber-500/40"
            }`}
          >
            {t.sections.allGenres}
          </button>
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => setActiveGenre(g.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                activeGenre === g.id
                  ? "bg-amber-500 text-zinc-950 border-amber-400 shadow-md shadow-amber-500/20"
                  : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-amber-500/40"
              }`}
            >
              {lang === "ar" ? g.ar : g.en}
            </button>
          ))}
        </div>
      </section>

      {/* TRENDING MOVIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            {t.sections.trending}
          </h2>
          <button
            onClick={() => navigate("movies")}
            className="text-sm text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <span>{t.common.viewAll}</span>
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {isLoading ? (
          <SkeletonRow />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
            {filteredByGenre.slice(0, 6).map((item) => (
              <MediaCard
                key={item.id}
                item={item}
                lang={lang}
                onOpen={openDetail}
                isWishlisted={isWishlisted(item)}
                onToggleWatchlist={toggleWatchlist}
              />
            ))}
          </div>
        )}
      </section>

      {/* MORE LIVE TMDB COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5"><Film className="w-5 h-5 text-amber-400" />{lang === "ar" ? "أحدث الإضافات السينمائية" : "Recently Added Movies"}</h2>
          <button onClick={() => navigate("movies")} className="text-sm text-amber-400 font-semibold">{t.common.viewAll}</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {[...allMovies].sort((a, b) => (b.release_date || "").localeCompare(a.release_date || "")).slice(0, 6).map((item) => <MediaCard key={`latest-${item.id}`} item={item} lang={lang} onOpen={openDetail} isWishlisted={isWishlisted(item)} onToggleWatchlist={toggleWatchlist} />)}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5"><Award className="w-5 h-5 text-amber-400" />{t.sections.topRated}</h2>
          <button onClick={() => navigate("movies")} className="text-sm text-amber-400 font-semibold">{t.common.viewAll}</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {[...allMovies].sort((a, b) => b.vote_average - a.vote_average).slice(0, 6).map((item) => <MediaCard key={`rated-${item.id}`} item={item} lang={lang} onOpen={openDetail} isWishlisted={isWishlisted(item)} onToggleWatchlist={toggleWatchlist} />)}
        </div>
      </section>

      {/* SAFE ADSENSE SLOT (Far from player & nav buttons) */}

      {/* TV SERIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <Tv className="w-5 h-5 text-red-500" />
            {t.sections.tvShows}
          </h2>
          <button
            onClick={() => navigate("tv")}
            className="text-sm text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <span>{t.common.viewAll}</span>
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {allTV.slice(0, 6).map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              lang={lang}
              onOpen={openDetail}
              isWishlisted={isWishlisted(item)}
              onToggleWatchlist={toggleWatchlist}
            />
          ))}
        </div>
      </section>

      {/* EDITORIAL / ORIGINAL NEWS (AdSense Content Compliance) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <Newspaper className="w-5 h-5 text-amber-400" />
            {t.sections.editorial}
          </h2>
          <button
            onClick={() => navigate("news")}
            className="text-sm text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <span>{t.common.viewAll}</span>
            {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.slice(0, 3).map((art) => (
            <article
              key={art.id}
              className="group rounded-2xl overflow-hidden bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 transition-all"
            >
              <a href={`/article/${encodeURIComponent(String(art.id))}`} onClick={(event) => { event.preventDefault(); openArticle(art); }} className="block h-full">
              <div className="aspect-video overflow-hidden bg-zinc-800">
                <img
                  src={art.image || "/images/poster-fallback.svg"}
                  alt={lang === "ar" ? art.title_ar : art.title_en}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-amber-400 font-semibold">
                    <span>{lang === "ar" ? art.category_ar : art.category_en}</span>
                    <span className="text-zinc-500">{art.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-white leading-snug group-hover:text-amber-400 transition-colors">
                    {lang === "ar" ? art.title_ar : art.title_en}
                  </h3>
                  <p className="text-sm text-zinc-400 line-clamp-2">
                    {lang === "ar" ? art.excerpt_ar : art.excerpt_en}
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1 pt-2">
                  {t.common.readMore}
                  {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </span>
              </div>
              </a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );

  const renderDetail = () => {
    if (!selectedItem) return renderHome();
    const title = lang === "ar" ? selectedItem.title_ar : selectedItem.title_en;
    const overview = lang === "ar" ? selectedItem.overview_ar : selectedItem.overview_en;
    const cast = SEED_PEOPLE.filter((p) => (selectedItem.cast_ids || []).includes(p.id));
    const similar = allMedia.filter((m) => m.id !== selectedItem.id).slice(0, 6);

    return (
      <div className="pb-16">
        <div className="relative min-h-[55vh] flex items-end overflow-hidden">
          <img
            src={selectedItem.backdrop_path || "/images/backdrop-fallback.svg"}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/75 to-black/40" />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-10">
            <button
              onClick={() => navigate("home")}
              className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-amber-400 transition-colors"
            >
              {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{t.details.back}</span>
            </button>

            <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">
              <img
                src={selectedItem.poster_path || "/images/poster-fallback.svg"}
                alt={title}
                className="w-48 sm:w-56 rounded-2xl shadow-2xl border border-zinc-700/80 shrink-0"
              />
              <div className="space-y-4 flex-1">
                <h1 className="text-3xl sm:text-5xl font-black text-white">{title}</h1>

                <div className="flex flex-wrap gap-3 text-sm text-zinc-300">
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-bold">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {selectedItem.vote_average.toFixed(1)}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-700">
                    {t.details.releaseDate}: {selectedItem.release_date}
                  </span>
                  {selectedItem.runtime && (
                    <span className="px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-700">
                      {selectedItem.runtime} {t.details.minutes}
                    </span>
                  )}
                  {selectedItem.seasons && (
                    <span className="px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-700">
                      {selectedItem.seasons} {t.details.seasons} • {selectedItem.episodes} {t.details.episodes}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-700">
                    {selectedItem.original_language}
                  </span>
                </div>

                {selectedItem.director && (
                  <p className="text-sm text-zinc-400">
                    <strong className="text-zinc-200">{t.details.director}:</strong> {selectedItem.director}
                  </p>
                )}

                <p className="text-zinc-300 leading-relaxed max-w-3xl text-base">
                  {overview}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => openTrailer(selectedItem)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-all shadow-lg shadow-amber-500/20"
                  >
                    <Play className="w-5 h-5 fill-zinc-950" />
                    <span>{t.hero.watchTrailer}</span>
                  </button>
                  <button
                    onClick={() => toggleWatchlist(selectedItem)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-xl border font-semibold transition-all ${
                      isWishlisted(selectedItem)
                        ? "bg-red-600/20 border-red-500 text-red-400"
                        : "bg-zinc-900 border-zinc-700 text-white hover:border-amber-500/50"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted(selectedItem) ? "fill-red-500" : ""}`} />
                    <span>{isWishlisted(selectedItem) ? t.hero.inWatchlist : t.hero.addToWatchlist}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 mt-12">
          {/* Cast */}
          {cast.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-white mb-5 flex items-center gap-2">
                <Users className="w-5 h-5 text-amber-400" />
                {t.sections.cast}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {cast.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => openPerson(p)}
                    className="group bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 rounded-2xl p-3 text-center cursor-pointer transition-all"
                  >
                    <img
                      src={p.profile_path || "/images/poster-fallback.svg"}
                      alt={p.name}
                      className="w-24 h-24 rounded-full object-cover mx-auto mb-3 border-2 border-zinc-700 group-hover:border-amber-400 transition-colors"
                    />
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-400">
                      {lang === "ar" ? p.name_ar : p.name}
                    </h4>
                    <p className="text-xs text-zinc-400">{lang === "ar" ? p.role_ar : p.role}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery */}
          {selectedItem.gallery && selectedItem.gallery.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-white mb-5">{t.sections.gallery}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {selectedItem.gallery.map((img, i) => (
                  <img
                    key={i}
                    src={img || "/images/backdrop-fallback.svg"}
                    alt={`${title} ${i + 1}`}
                    loading="lazy"
                    className="rounded-2xl aspect-video object-cover border border-zinc-800"
                  />
                ))}
              </div>
            </section>
          )}


          {/* Similar Titles */}
          <section>
            <h2 className="text-xl font-bold text-white mb-5">{t.sections.similar}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-5">
              {similar.map((item) => (
                <MediaCard
                  key={`${item.media_type}-${item.id}`}
                  item={item}
                  lang={lang}
                  onOpen={openDetail}
                  isWishlisted={isWishlisted(item)}
                  onToggleWatchlist={toggleWatchlist}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  };

  const renderPerson = () => {
    if (!selectedPerson) return renderHome();
    const works = allMedia.filter((m) => (m.cast_ids || []).includes(selectedPerson.id));
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        <button
          onClick={() => navigate("people")}
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400"
        >
          {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{t.details.back}</span>
        </button>

        <div className="flex flex-col md:flex-row gap-8 items-start bg-zinc-900/60 border border-zinc-800 p-6 sm:p-8 rounded-3xl">
          <img
            src={selectedPerson.profile_path || "/images/poster-fallback.svg"}
            alt={selectedPerson.name}
            className="w-48 h-48 sm:w-56 sm:h-56 rounded-2xl object-cover border border-zinc-700 shrink-0"
          />
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              {lang === "ar" ? selectedPerson.name_ar : selectedPerson.name}
            </h1>
            <p className="text-amber-400 font-semibold">
              {lang === "ar" ? selectedPerson.role_ar : selectedPerson.role}
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-zinc-400">
              <span><strong>{t.details.birthday}:</strong> {selectedPerson.birthday}</span>
              <span><strong>{t.details.birthplace}:</strong> {selectedPerson.birthplace}</span>
            </div>
            <div className="pt-2">
              <h3 className="text-sm font-bold text-zinc-200 mb-1">{t.details.biography}</h3>
              <p className="text-zinc-300 leading-relaxed">
                {lang === "ar" ? selectedPerson.biography_ar : selectedPerson.biography_en}
              </p>
            </div>
          </div>
        </div>

        <section>
          <h2 className="text-2xl font-bold text-white mb-6">{t.sections.filmography}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-5">
            {works.map((item) => (
              <MediaCard
                key={`${item.media_type}-${item.id}`}
                item={item}
                lang={lang}
                onOpen={openDetail}
                isWishlisted={isWishlisted(item)}
                onToggleWatchlist={toggleWatchlist}
              />
            ))}
          </div>
        </section>
      </div>
    );
  };

  const renderAdmin = () => (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t.admin.title}</h1>
        </div>
        {adminAuthenticated && (
          <button
            onClick={async () => { const fb = firebaseClient || (firebaseConfigured ? await import("./firebase") : null); if (fb?.auth) await fb.signOut(fb.auth); setAdminAuthenticated(false); }}
            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-red-600/20 hover:text-red-400 text-zinc-300 text-sm font-semibold border border-zinc-700 transition-colors"
          >
            {t.admin.logoutBtn}
          </button>
        )}
      </div>

      {!adminAuthenticated ? (
        <form
          onSubmit={handleAdminLogin}
          className="max-w-md mx-auto bg-zinc-900/80 border border-zinc-800 rounded-3xl p-8 space-y-5 shadow-2xl"
        >
          <Lock className="w-10 h-10 text-amber-400 mx-auto" />
          <p className="text-center text-sm text-zinc-300">{t.admin.loginPrompt}</p>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400 leading-relaxed">
            {firebaseConfigured
              ? (lang === "ar" ? "الدخول محمي بحساب Google وصلاحية مدير موثقة من Firebase." : "Admin access uses Google sign-in and a trusted Firebase admin claim.")
              : (lang === "ar" ? "أكمل إعداد Firebase أولًا لتفعيل تسجيل دخول الإدارة." : "Complete Firebase setup to enable admin sign-in.")}
          </div>
          {adminError && <p className="text-xs text-red-400 text-center">{adminError}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition-colors"
          >
            {lang === "ar" ? "تسجيل الدخول باستخدام Google" : "Continue with Google"}
          </button>
        </form>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
            {[
              { id: "overview", label: t.admin.tabs.overview },
              { id: "articles", label: t.admin.tabs.articles },
              { id: "ads", label: t.admin.tabs.ads },
              { id: "api", label: t.admin.tabs.api }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAdminTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  adminTab === tab.id
                    ? "bg-amber-500 text-zinc-950"
                    : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {adminTab === "overview" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <p className="text-xs text-zinc-400 mb-1">الأعمال المفهرسة</p>
                <p className="text-3xl font-black text-amber-400">{allMedia.length}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <p className="text-xs text-zinc-400 mb-1">المقالات التحريرية</p>
                <p className="text-3xl font-black text-white">{articles.length}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                <p className="text-xs text-zinc-400 mb-1">حالة AdSense</p>
                <p className="text-lg font-bold text-emerald-400">
                  "متوقف لحين الموافقة"
                </p>
              </div>
            </div>
          )}

          {adminTab === "articles" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddArticle}
                className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4"
              >
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-amber-400" />
                  إضافة مقال سينمائي أصلي جديد
                </h3>
                <input
                  type="text"
                  value={newArticleTitle}
                  onChange={(e) => setNewArticleTitle(e.target.value)}
                  placeholder="عنوان المقال..."
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white"
                />
                <textarea
                  rows={3}
                  value={newArticleExcerpt}
                  onChange={(e) => setNewArticleExcerpt(e.target.value)}
                  placeholder="ملخص أو محتوى المقال..."
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-sm"
                >
                  نشر المقال
                </button>
              </form>

              <div className="space-y-3">
                {articles.map((art) => (
                  <div
                    key={art.id}
                    className="flex items-center justify-between bg-zinc-900/70 border border-zinc-800 p-4 rounded-xl"
                  >
                    <div>
                      <p className="font-bold text-white text-sm">{art.title_ar}</p>
                      <p className="text-xs text-zinc-400">{art.date}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteArticle(art)}
                      className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === "ads" && (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white">تفعيل أماكن الإعلانات (Ad Slots)</h3>
                  <p className="text-xs text-zinc-400">هذه مفاتيح تشغيل أماكن الإعلانات فقط. الإعلانات الفعلية متوقفة حتى الموافقة وإعداد CMP معتمد.</p>
                </div>
                <input
                  type="checkbox"
                  checked={siteSettings.adsEnabled}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, adsEnabled: e.target.checked })
                  }
                  className="w-5 h-5 accent-amber-500"
                />
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400 leading-relaxed">
                رقم الناشر وملف ads.txt يُضبطان من ملف .env على الخادم، وليس من لوحة المتصفح. لن يتم تحميل سكربت الإعلانات إلا بعد الموافقة، وإضافة Client ID وSlot IDs، وتأكيد إعداد CMP معتمد.
              </div>

              <button
                onClick={() => showToast(t.common.savedSuccess)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-sm"
              >
                {t.common.saveChanges}
              </button>
            </div>
          )}

          {adminTab === "appearance" && (
            <div className="space-y-6">
              <div className="mc-settings-heading"><div><span className="mc-eyebrow">DESIGN STUDIO</span><h2 className="text-2xl font-black text-white mt-2">مركز تخصيص المظهر</h2><p className="text-sm text-zinc-400 mt-2">اضبط هوية الموقع وحركة الواجهة من مكان واحد.</p></div><span className="mc-live-badge"><i /> LIVE SETTINGS</span></div>
              <div className="grid gap-5 xl:grid-cols-2">
                <section className="mc-settings-card space-y-5"><div className="mc-settings-card-title"><span className="mc-settings-icon">✦</span><div><h3>هوية المنصة</h3><p>الاسم والتواصل ومظهر المحتوى.</p></div></div>
                  <label className="mc-field"><span>العبارة التعريفية</span><input value={siteSettings.siteTagline || ""} onChange={(e) => setSiteSettings({ ...siteSettings, siteTagline: e.target.value })} maxLength={90} className="mc-input w-full" placeholder="Your cinematic story starts here" /></label>
                  <label className="mc-field"><span>بريد التواصل</span><input type="email" value={siteSettings.contactEmail || ""} onChange={(e) => setSiteSettings({ ...siteSettings, contactEmail: e.target.value })} className="mc-input w-full" /></label>
                  <label className="mc-field"><span>SEO Title</span><input value={siteSettings.seoTitle || ""} onChange={(e) => setSiteSettings({ ...siteSettings, seoTitle: e.target.value })} maxLength={70} className="mc-input w-full" /></label>
                </section>
                <section className="mc-settings-card space-y-5"><div className="mc-settings-card-title"><span className="mc-settings-icon">◎</span><div><h3>الفيلم المميز</h3><p>تحكم في العرض التلقائي للأفلام.</p></div></div>
                  <label className="mc-toggle-row"><span><strong>تبديل تلقائي</strong><small>انتقال بين الأفلام المميزة تلقائيًا.</small></span><input type="checkbox" checked={siteSettings.heroAutoRotate !== false} onChange={(e) => setSiteSettings({ ...siteSettings, heroAutoRotate: e.target.checked })} /></label>
                  <label className="mc-field"><span>مدة ظهور كل فيلم</span><select value={siteSettings.heroIntervalSeconds || 7} onChange={(e) => setSiteSettings({ ...siteSettings, heroIntervalSeconds: Number(e.target.value) })} className="mc-input w-full"><option value={5}>5 ثوانٍ</option><option value={7}>7 ثوانٍ</option><option value={9}>9 ثوانٍ</option><option value={12}>12 ثانية</option></select></label>
                  <div className="mc-settings-note">التغييرات تُطبّق مباشرة على المعاينة وتُحفظ في هذا المتصفح.</div>
                </section>
              </div>
              <div className="mc-settings-footer"><span>نسخة MANGA CINEMA ELITE</span><button onClick={() => showToast("تم حفظ الإعدادات محليًا") } className="mc-primary-button">حفظ الإعدادات</button></div>
            </div>
          )}

          {adminTab === "api" && (
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed">
                مفاتيح TMDB محفوظة على الخادم فقط، ولا تُدخل أو تُعرض داخل المتصفح. يتم جلب البيانات عبر API proxy مع تحقق من المسارات وتحديد معدل الطلبات.
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">عنوان SEO الرئيسي (Meta Title)</label>
                <input
                  type="text"
                  value={siteSettings.seoTitle}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, seoTitle: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white text-sm"
                />
              </div>
              <button
                onClick={() => showToast(t.common.savedSuccess)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-sm"
              >
                {t.common.saveChanges}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderLegalPage = (type) => {
    const contentMap = {
      about: { title: t.legal.about, body: lang === "ar" ? "MANGA CINEMA منصة سينمائية مستقلة أسسها وطوّرها Mahmmed Khalil، انطلاقًا من شغفه بالأفلام والتقنية وتجربة المستخدم. تجمع المنصة بيانات تعريفية عن الأفلام والمسلسلات والنجوم، وتساعد الزوار على اكتشاف أعمال جديدة ومتابعة تفاصيلها ومراجعاتها ومقاطعها الترويجية الرسمية. هدفنا تقديم تجربة عربية أنيقة وسهلة، باهتمام بالتفاصيل واحترام لحقوق الملكية الفكرية. لا تستضيف المنصة ملفات الأفلام ولا توفّر بثًا غير مصرح به." : "MANGA CINEMA is an independent cinema discovery platform founded and developed by Mahmmed Khalil, bringing together a passion for movies, technology, and thoughtful user experience. It helps visitors discover films, series, and talent through catalog information, editorial features, and official promotional videos. Our goal is to make exploring cinema feel clear, welcoming, and beautifully organized while respecting intellectual property. The platform does not host or distribute movie files." },
      privacy: {
        title: t.legal.privacy,
        body:
          lang === "ar"
            ? "نحن نحترم خصوصية زوارنا. يستخدم الموقع ملفات تعريف الارتباط (Cookies) لتحسين تجربة المستخدم وحفظ قائمة المفضلة محليًا. عند تفعيل Google AdSense، قد تستخدم Google وشركاؤها ملفات تعريف الارتباط لعرض إعلانات ملائمة لاهتماماتك وفقًا لسياسات خصوصية Google."
            : "We respect visitor privacy. Local storage is used to save your watchlist and language preferences. When Google AdSense is enabled, Google and third-party vendors may use cookies to serve relevant ads."
      },
      terms: {
        title: t.legal.terms,
        body:
          lang === "ar"
            ? "باستخدامك لمنصة MANGA CINEMA فإنك توافق على أن جميع البيانات السينمائية تُقدم لأغراض المعرفة والاستكشاف، ولا يقوم الموقع باستضافة أو بث أو تنزيل أي ملفات فيديو محمية بحقوق النشر."
            : "By using MANGA CINEMA, you agree that all catalog metadata is provided for discovery and informational purposes. We do not host, stream, or redistribute copyrighted video files."
      },
      dmca: {
        title: t.legal.dmca,
        body:
          lang === "ar"
            ? "نلتزم التزامًا كاملًا بحقوق الملكية الفكرية. جميع الفيديوهات المعروضة هي روابط تضمين رسمية (YouTube Embed) لمصادرها الأصلية. لأي استفسار متعلق بحقوق النشر يرجى التواصل عبر صفحة اتصل بنا."
            : "We respect intellectual property rights. All trailers are official YouTube embeds. For any copyright inquiries, please reach out through our Contact page."
      },
      credits: {
        title: t.legal.credits,
        body:
          "This product uses the TMDB API but is not endorsed or certified by TMDB. نحن فخورون باستخدام بيانات وصور قاعدة بيانات الأفلام العالمية The Movie Database (TMDB) لتقديم تجربة سينمائية متميزة."
      }
    };

    const page = contentMap[type] || contentMap.about;
    const aboutFaq = [
      { q: "ما هي MANGA CINEMA؟", a: "MANGA CINEMA منصة سينمائية لاكتشاف الأفلام والمسلسلات والتعرف على النجوم، مع تفاصيل وترشيحات تساعدك تختار ما تشاهده." },
      { q: "من وراء المنصة؟", a: "أنا Mahmmed Khalil، مؤسس ومطوّر MANGA CINEMA. بدأت الفكرة من اهتمامي بالسينما والتكنولوجيا، ورغبتي في بناء تجربة عربية سهلة وأنيقة." },
      { q: "من أين تأتي بيانات الأفلام؟", a: "نستخدم TMDB لجلب بيانات الكتالوج والصور والتقييمات. المنصة مش معتمدة من TMDB وليست مصدرًا رسميًا له." },
      { q: "هل يمكنني مشاهدة الأفلام من الموقع؟", a: "الموقع مخصص للاكتشاف والمعلومات. لا نستضيف ملفات الأفلام أو نوفر بثًا مباشرًا لها، ونعرض التريلرات الرسمية من YouTube." },
      { q: "إزاي أتواصل معنا؟", a: "من صفحة تواصل معنا يمكنك إرسال رسالة عبر بريدك الإلكتروني." }
    ];
    return (
      <div className="mc-legal-shell max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="mb-9"><span className="mc-eyebrow">MANGA CINEMA / {type.toUpperCase()}</span><h1 className="text-3xl sm:text-4xl font-black text-white mt-3">{page.title}</h1>{type === "about" && <p className="text-zinc-400 mt-3">احكايتنا في أسئلة وإجابات.</p>}</div>
        {type === "about" ? <div className="space-y-3">{aboutFaq.map((item, index) => <details key={item.q} className="mc-faq-card" open={index === 0}><summary><span className="mc-faq-number">0{index + 1}</span><span className="flex-1">{item.q}</span><span className="mc-faq-plus" aria-hidden="true">+</span></summary><div className="mc-faq-answer">{item.a}</div></details>)}</div> : <div className="mc-legal-card"><p className="text-zinc-300 leading-loose text-base">{page.body}</p></div>}
        {type === "credits" && <div className="mt-5 mc-legal-card flex items-center gap-5"><div className="px-4 py-2 rounded-lg bg-[#0d253f] text-[#01b4e4] font-black tracking-widest text-xl">TMDB</div><p className="text-sm text-zinc-200 font-medium">This product uses the TMDB API but is not endorsed or certified by TMDB.</p></div>}
      </div>
    );
  };

  const renderContact = () => (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 space-y-6">
      <h1 className="text-3xl font-black text-white">{t.legal.contact}</h1>
      {contactSent ? (
        <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0" />
          <p>{lang === "ar" ? "تم استلام رسالتك بنجاح! سنرد عليك في أقرب وقت." : "Your email app has opened. Press Send to deliver your message."}</p>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const name = String(data.get("name") || "").trim();
            const sender = String(data.get("email") || "").trim();
            const message = String(data.get("message") || "").trim();
            const subject = encodeURIComponent("MANGA CINEMA Contact: " + name);
            const body = encodeURIComponent("Name: " + name + "\nReply email: " + sender + "\n\n" + message);
            window.location.href = "mailto:" + siteSettings.contactEmail + "?subject=" + subject + "&body=" + body;
            setContactSent(true);
          }}
          className="bg-zinc-900 border border-zinc-800 p-6 sm:p-8 rounded-3xl space-y-4"
        >
          <input
            required
            type="text"
            placeholder={lang === "ar" ? "الاسم الكامل" : "Full Name"}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white"
          />
          <input
            required
            type="email"
            placeholder={lang === "ar" ? "البريد الإلكتروني" : "Email Address"}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white"
          />
          <textarea
            required
            rows={4}
            placeholder={lang === "ar" ? "اكتب رسالتك هنا..." : "Write your message..."}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold"
          >
            {lang === "ar" ? "إرسال الرسالة" : "Send Message"}
          </button>
        </form>
      )}
    </div>
  );

  // ============================================================================
  // 7. MAIN LAYOUT SHELL
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-amber-500 selection:text-zinc-950 flex flex-col">
      {/* SAVE TOAST */}
      {saveToast && (
        <div className="fixed bottom-6 end-6 z-50 px-5 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* HEADER NAVIGATION */}
      <header className="sticky top-0 z-40 bg-[#09090b]/85 backdrop-blur-xl border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 text-xl font-black tracking-wider text-white shrink-0"
          >
            <div className="mc-brand-mark"><img src="/favicon.svg" alt="" width="40" height="40" /></div>
            <span className="bg-gradient-to-r from-amber-300 via-amber-400 to-white bg-clip-text text-transparent">
              MANGA CINEMA
            </span>
          </button>

          {/* Desktop Links */}
          <nav className="hidden lg:flex items-center gap-1 text-sm font-semibold">
            {[
              { id: "home", label: t.nav.home },
              { id: "movies", label: t.nav.movies },
              { id: "tv", label: t.nav.tv },
              { id: "people", label: t.nav.people },
              { id: "news", label: t.nav.news },
              { id: "watchlist", label: `${t.nav.watchlist} (${watchlist.length})` }
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`px-3.5 py-2 rounded-xl transition-colors ${
                  route === item.id
                    ? "bg-amber-500/15 text-amber-400"
                    : "text-zinc-300 hover:text-white hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Controls: Search + Language + Admin */}
          <div className="flex items-center gap-2.5 flex-1 lg:flex-initial justify-end max-w-xs sm:max-w-sm">
            <div className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-zinc-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full ps-9 pe-8 py-2 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500/60"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-amber-400 flex items-center gap-1.5 shrink-0"
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "EN" : "عربي"}</span>
            </button>

            <button
              onClick={() => setSettingsOpen(true)}
              className="hidden sm:flex p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-amber-400"
              title={lang === "ar" ? "إعدادات الموقع" : "Site settings"}
              aria-label={lang === "ar" ? "إعدادات الموقع" : "Site settings"}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-200"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-4 space-y-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: "home", label: t.nav.home },
                { id: "movies", label: t.nav.movies },
                { id: "tv", label: t.nav.tv },
                { id: "people", label: t.nav.people },
                { id: "news", label: t.nav.news },
                { id: "watchlist", label: t.nav.watchlist },
                { id: "settings", label: lang === "ar" ? "الإعدادات" : "Settings" },
                { id: "admin", label: t.nav.admin }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (item.id === "settings") setSettingsOpen(true);
                    else navigate(item.id);
                  }}
                  className="px-3 py-2.5 rounded-xl bg-zinc-900 text-start text-sm font-semibold text-zinc-200"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1">
        {searchQuery.trim() ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
              <h2 className="text-2xl font-bold text-white">
                {t.search.resultsFor} <span className="text-amber-400">"{searchQuery}"</span>
              </h2>
              <button
                onClick={() => setSearchQuery("")}
                className="text-sm text-zinc-400 hover:text-white underline"
              >
                {t.search.clearSearch}
              </button>
            </div>

            {searchResults.movies.length === 0 &&
            searchResults.tv.length === 0 &&
            searchResults.people.length === 0 ? (
              <div className="text-center py-20 text-zinc-400">
                <Search className="w-12 h-12 mx-auto mb-3 text-zinc-700" />
                <p>{t.search.noResults}</p>
              </div>
            ) : (
              <div className="space-y-10">
                {searchResults.movies.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">{t.nav.movies}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
                      {searchResults.movies.map((m) => (
                        <MediaCard
                          key={m.id}
                          item={m}
                          lang={lang}
                          onOpen={openDetail}
                          isWishlisted={isWishlisted(m)}
                          onToggleWatchlist={toggleWatchlist}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.tv.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">{t.nav.tv}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-5">
                      {searchResults.tv.map((s) => (
                        <MediaCard
                          key={s.id}
                          item={s}
                          lang={lang}
                          onOpen={openDetail}
                          isWishlisted={isWishlisted(s)}
                          onToggleWatchlist={toggleWatchlist}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.people.length > 0 && (
                  <div>
                    <h3 className="text-lg font-bold text-white mb-4">{t.nav.people}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {searchResults.people.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => openPerson(p)}
                          className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 cursor-pointer"
                        >
                          <img src={p.profile_path || "/images/poster-fallback.svg"} alt={p.name} className="w-12 h-12 rounded-full object-cover" />
                          <div>
                            <p className="text-sm font-bold text-white">{lang === "ar" ? p.name_ar : p.name}</p>
                            <p className="text-xs text-zinc-400">{lang === "ar" ? p.role_ar : p.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : route === "home" ? (
          renderHome()
        ) : route === "movies" ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <h1 className="text-3xl font-black text-white">{t.nav.movies}</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
              {allMovies.map((m) => (
                <MediaCard key={m.id} item={m} lang={lang} onOpen={openDetail} isWishlisted={isWishlisted(m)} onToggleWatchlist={toggleWatchlist} />
              ))}
            </div>
            <div className="flex justify-center">
              <button onClick={() => loadMore("movie")} disabled={isLoadingMore} className="px-8 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold transition-all">{isLoadingMore ? t.common.loading : (lang === "ar" ? "تحميل المزيد من الأفلام" : "Load More Movies")}</button>
            </div>
          </div>
        ) : route === "tv" ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <h1 className="text-3xl font-black text-white">{t.nav.tv}</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
              {allTV.map((s) => <MediaCard key={s.id} item={s} lang={lang} onOpen={openDetail} isWishlisted={isWishlisted(s)} onToggleWatchlist={toggleWatchlist} />)}
            </div>
            <div className="flex justify-center">
              <button onClick={() => loadMore("tv")} disabled={isLoadingMore} className="px-8 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-bold transition-all">{isLoadingMore ? t.common.loading : (lang === "ar" ? "تحميل المزيد من المسلسلات" : "Load More TV Shows")}</button>
            </div>
          </div>
        ) : route === "people" ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <h1 className="text-3xl font-black text-white">{t.nav.people}</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
              {SEED_PEOPLE.map((p) => (
                <div
                  key={p.id}
                  onClick={() => openPerson(p)}
                  className="bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/40 rounded-2xl p-4 text-center cursor-pointer transition-all"
                >
                  <img
                    src={p.profile_path || "/images/poster-fallback.svg"}
                    alt={p.name}
                    className="w-28 h-28 rounded-full object-cover mx-auto mb-3 border-2 border-zinc-700"
                  />
                  <h3 className="font-bold text-white">{lang === "ar" ? p.name_ar : p.name}</h3>
                  <p className="text-xs text-amber-400 mt-1">{lang === "ar" ? p.role_ar : p.role}</p>
                </div>
              ))}
            </div>
          </div>
        ) : route === "news" ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <h1 className="text-3xl font-black text-white">{t.nav.news}</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {articles.map((art) => (
                <article
                  key={art.id}
                  className="rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-amber-500/40 transition-all"
                >
                  <a
                    href={`/article/${encodeURIComponent(String(art.id))}`}
                    onClick={(event) => { event.preventDefault(); openArticle(art); }}
                    className="block h-full cursor-pointer"
                  >
                    <img src={art.image || "/images/poster-fallback.svg"} alt={lang === "ar" ? art.title_ar : art.title_en} className="w-full aspect-video object-cover" />
                    <div className="p-5 space-y-2">
                      <span className="text-xs text-amber-400 font-bold">{art.date}</span>
                      <h2 className="font-bold text-white">{lang === "ar" ? art.title_ar : art.title_en}</h2>
                      <p className="text-sm text-zinc-400">{lang === "ar" ? art.excerpt_ar : art.excerpt_en}</p>
                    </div>
                  </a>
                </article>
              ))}
            </div>
          </div>
        ) : route === "article" && selectedArticle ? (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
            <button
              onClick={() => navigate("news")}
              className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400"
            >
              {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{t.details.back}</span>
            </button>
            <img
              src={selectedArticle.image || "/images/backdrop-fallback.svg"}
              alt={selectedArticle.title_ar}
              className="w-full aspect-video object-cover rounded-3xl border border-zinc-800"
            />
            <div className="text-xs text-amber-400 font-bold">
              {selectedArticle.date} • {selectedArticle.author}
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              {lang === "ar" ? selectedArticle.title_ar : selectedArticle.title_en}
            </h1>
            <p className="text-zinc-300 leading-loose text-lg">
              {lang === "ar" ? selectedArticle.content_ar : selectedArticle.content_en}
            </p>
            <AdSlot settings={siteSettings} slotName="Editorial Article" t={t} />
          </div>
        ) : route === "watchlist" ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Heart className="w-7 h-7 text-red-500 fill-red-500" />
              {t.watchlist.title}
            </h1>
            {watchlist.length === 0 ? (
              <div className="text-center py-20 bg-zinc-900/50 border border-zinc-800 rounded-3xl space-y-4">
                <Bookmark className="w-12 h-12 text-zinc-700 mx-auto" />
                <h3 className="text-xl font-bold text-white">{t.watchlist.emptyTitle}</h3>
                <p className="text-zinc-400 text-sm max-w-md mx-auto">{t.watchlist.emptyDesc}</p>
                <button
                  onClick={() => navigate("home")}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 text-zinc-950 font-bold text-sm"
                >
                  {t.watchlist.exploreBtn}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
                {watchlist.map((item) => (
                  <MediaCard
                    key={`${item.media_type}-${item.id}`}
                    item={item}
                    lang={lang}
                    onOpen={openDetail}
                    isWishlisted={true}
                    onToggleWatchlist={toggleWatchlist}
                  />
                ))}
              </div>
            )}
          </div>
        ) : route === "detail" ? (
          renderDetail()
        ) : route === "person" ? (
          renderPerson()
        ) : route === "admin" ? (
          renderAdmin()
        ) : route === "contact" ? (
          renderContact()
        ) : (
          renderLegalPage(route)
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-zinc-950 border-t border-zinc-800/80 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-lg font-black text-amber-400">
                <Film className="w-5 h-5" />
                <span>MANGA CINEMA</span>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
                {t.tagline}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0d253f]/60 border border-[#01b4e4]/30 text-[11px] text-[#01b4e4]">
                <span className="font-black">TMDB</span>
                <span className="text-zinc-300">{t.footer.tmdbNotice}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4 text-sm">{t.footer.quickLinks}</h4>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li><button onClick={() => navigate("movies")} className="hover:text-amber-400">{t.nav.movies}</button></li>
                <li><button onClick={() => navigate("tv")} className="hover:text-amber-400">{t.nav.tv}</button></li>
                <li><button onClick={() => navigate("people")} className="hover:text-amber-400">{t.nav.people}</button></li>
                <li><button onClick={() => navigate("news")} className="hover:text-amber-400">{t.nav.news}</button></li>
                <li><button onClick={() => navigate("watchlist")} className="hover:text-amber-400">{t.nav.watchlist}</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4 text-sm">{t.footer.legalLinks}</h4>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li><button onClick={() => navigate("about")} className="hover:text-amber-400">{t.legal.about}</button></li>
                <li><button onClick={() => navigate("contact")} className="hover:text-amber-400">{t.legal.contact}</button></li>
                <li><button onClick={() => navigate("privacy")} className="hover:text-amber-400">{t.legal.privacy}</button></li>
                <li><button onClick={() => navigate("terms")} className="hover:text-amber-400">{t.legal.terms}</button></li>
                <li><button onClick={() => navigate("dmca")} className="hover:text-amber-400">{t.legal.dmca}</button></li>
                <li><button onClick={() => navigate("credits")} className="hover:text-amber-400">{t.legal.credits}</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-zinc-900 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>{t.footer.rights}</p>
            <p>Dark Cinema Edition • Ready for SEO & AdSense</p>
          </div>
        </div>
      </footer>

      {/* YOUTUBE TRAILER MODAL */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setSettingsOpen(false)} role="dialog" aria-modal="true" aria-labelledby="public-settings-title">
          <section className="w-full max-w-lg rounded-2xl border border-zinc-700 bg-zinc-950 p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-bold tracking-[.2em] text-amber-400">MANGA CINEMA</p><h2 id="public-settings-title" className="mt-2 text-2xl font-black text-white">{lang === "ar" ? "الإعدادات" : "Settings"}</h2><p className="mt-1 text-sm text-zinc-400">{lang === "ar" ? "خصص تجربة التصفح وافتح صفحات المنصة." : "Customize your browsing experience and explore the site."}</p></div>
              <button type="button" onClick={() => setSettingsOpen(false)} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white" aria-label={lang === "ar" ? "إغلاق" : "Close"}><X className="h-5 w-5" /></button>
            </div>
            <label className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm text-zinc-200">
              <span>{lang === "ar" ? "تشغيل أفلام الواجهة تلقائيًا" : "Auto-rotate featured titles"}</span>
              <input type="checkbox" checked={siteSettings.heroAutoRotate !== false} onChange={(event) => setSiteSettings({ ...siteSettings, heroAutoRotate: event.target.checked })} className="h-5 w-5 accent-amber-500" />
            </label>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => navigate("about")} className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-bold text-white hover:border-amber-500/60">{lang === "ar" ? "من نحن" : "About us"}</button>
              <button type="button" onClick={() => navigate("privacy")} className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-bold text-white hover:border-amber-500/60">{lang === "ar" ? "الخصوصية" : "Privacy"}</button>
              <button type="button" onClick={() => navigate("contact")} className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm font-bold text-white hover:border-amber-500/60">{lang === "ar" ? "تواصل معنا" : "Contact"}</button>
              <button type="button" onClick={() => { setSettingsOpen(false); navigate("admin"); }} className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-300 hover:bg-amber-500/20">{lang === "ar" ? "لوحة الإدارة" : "Admin panel"}</button>
            </div>
          </section>
        </div>
      )}
      {trailerModal.open && (
        <TrailerModal
          trailerId={trailerModal.id}
          title={trailerModal.title}
          loading={trailerModal.loading}
          error={trailerModal.error}
          lang={lang}
          onClose={closeTrailer}
          t={t}
        />
      )}
    </div>
  );
}

