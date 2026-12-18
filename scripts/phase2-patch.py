from pathlib import Path
import re

p = Path(r"C:\Users\Nada Khalil\Desktop\MANGA-CINEMA\src\App.tsx")
s = p.read_text(encoding="utf-8")

def rep(old, new, label):
    global s
    if old not in s:
        raise RuntimeError("Missing patch target: " + label)
    s = s.replace(old, new, 1)
    print("Patched:", label)

rep("import React, { useState, useEffect, useMemo } from 'react';",
    "import React, { useState, useEffect, useMemo, useRef } from 'react';\nimport { firebaseReady, auth, db, googleProvider, signInWithPopup, signOut, getIdTokenResult, onAuthStateChanged, collection, getDocs, query, orderBy, limit, addDoc, serverTimestamp } from './firebase';",
    "Firebase imports")

start = s.index("// YouTube Embed Modal")
end = s.index("// ============================================================================\n// 5. MAIN APPLICATION COMPONENT", start)
modal = """// YouTube Embed Modal: create the iframe only after a valid trailer is found.
const TrailerModal = ({ trailerId, title, onClose, t, loading, error, lang }) => {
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
            <iframe className="absolute inset-0 w-full h-full" src={"https://www.youtube-nocookie.com/embed/" + trailerId + "?autoplay=1&rel=0&modestbranding=1"} title={title} frameBorder="0" referrerPolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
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

"""
s = s[:start] + modal + s[end:]
print("Patched: trailer modal")

rep('const [trailerModal, setTrailerModal] = useState({ open: false, id: null, title: "" });',
    'const [trailerModal, setTrailerModal] = useState({ open: false, id: null, title: "", loading: false, error: false });\n  const trailerRequestRef = useRef(0);',
    "trailer modal state")

old_meta = """  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.title = siteSettings.seoTitle || "MANGA CINEMA";
  }, [lang, isRTL, siteSettings.seoTitle]);"""
new_meta = """  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    const routeTitle = route === "home" ? (lang === "ar" ? "اكتشف الأفلام والمسلسلات" : "Discover Movies & TV") :
      route === "movies" ? t.nav.movies : route === "tv" ? t.nav.tv :
      route === "people" ? t.nav.people : route === "news" ? t.nav.news :
      route === "detail" && selectedItem ? (lang === "ar" ? selectedItem.title_ar : selectedItem.title_en) :
      route === "person" && selectedPerson ? (lang === "ar" ? selectedPerson.name_ar : selectedPerson.name) : t.brand;
    document.title = routeTitle + " | MANGA CINEMA";
    const description = lang === "ar"
      ? "اكتشف الأفلام والمسلسلات والنجوم، وتعرّف على التقييمات والتريلرات والمقالات السينمائية."
      : "Discover movies, TV shows, cast, ratings, official trailers and original cinema articles.";
    let descriptionTag = document.querySelector('meta[name="description"]');
    if (!descriptionTag) {
      descriptionTag = document.createElement("meta");
      descriptionTag.setAttribute("name", "description");
      document.head.appendChild(descriptionTag);
    }
    descriptionTag.setAttribute("content", description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
  }, [lang, isRTL, route, selectedItem, selectedPerson, t.brand, t.nav]);"""
rep(old_meta, new_meta, "dynamic SEO metadata")

old_toast = """  const showToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(""), 3000);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAdminAuthenticated(false);
    setAdminError(lang === "ar"
      ? "لوحة الإدارة غير مفعّلة حتى إعداد تسجيل دخول آمن من الخادم."
      : "Admin access is disabled until server-side authentication is configured.");
  };"""
new_toast = """  const showToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(""), 3000);
  };

  const closeTrailer = () => {
    trailerRequestRef.current += 1;
    setTrailerModal({ open: false, id: null, title: "", loading: false, error: false });
  };

  const openTrailer = async (item) => {
    const requestId = ++trailerRequestRef.current;
    const title = lang === "ar" ? item.title_ar : item.title_en;
    const mediaType = item.media_type === "tv" ? "tv" : "movie";
    setTrailerModal({ open: true, id: null, title, loading: true, error: false });
    let videos = [];
    const languages = lang === "ar" ? ["ar-SA", "en-US"] : ["en-US", "ar-SA"];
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
    if (!firebaseReady || !auth) {
      setAdminError(lang === "ar"
        ? "إعداد Firebase غير مكتمل. أضف بيانات Web App في ملف .env ثم أعد تشغيل الموقع."
        : "Firebase is not configured. Add the Firebase Web App settings to .env and restart.");
      return;
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await getIdTokenResult(result.user, true);
      if (token.claims.admin !== true) {
        await signOut(auth);
        setAdminAuthenticated(false);
        setAdminError(lang === "ar"
          ? "تم تسجيل الدخول، لكن هذا الحساب ليس لديه صلاحية مدير."
          : "Signed in, but this account does not have the admin permission.");
        return;
      }
      setAdminAuthenticated(true);
      setAdminError("");
    } catch {
      setAdminError(lang === "ar"
        ? "تعذر تسجيل الدخول. تحقق من إعداد Google Authentication في Firebase."
        : "Sign-in failed. Check Firebase Google Authentication settings.");
    }
  };"""
rep(old_toast, new_toast, "TMDB trailer resolver and Firebase login")

old_input = """          <input
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder={t.admin.passwordPlaceholder}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-500"
          />"""
new_input = """          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400 leading-relaxed">
            {firebaseReady
              ? (lang === "ar" ? "الدخول محمي بحساب Google وصلاحية مدير موثقة من Firebase." : "Admin access uses Google sign-in and a trusted Firebase admin claim.")
              : (lang === "ar" ? "أكمل إعداد Firebase أولًا لتفعيل تسجيل دخول الإدارة." : "Complete Firebase setup to enable admin sign-in.")}
          </div>"""
rep(old_input, new_input, "remove password login UI")
rep("{t.admin.loginBtn}", '{lang === "ar" ? "تسجيل الدخول باستخدام Google" : "Continue with Google"}', "Google login button label")
rep('onClick={() => setAdminAuthenticated(false)}',
    'onClick={async () => { if (auth) await signOut(auth); setAdminAuthenticated(false); }',
    "Firebase logout")

old_hero = """onClick={() =>
                  setTrailerModal({
                    open: true,
                    id: heroMovie.trailer_youtube_id || "",
                    title: lang === "ar" ? heroMovie.title_ar : heroMovie.title_en
                  })
                }"""
rep(old_hero, "onClick={() => openTrailer(heroMovie)}", "hero trailer button")
old_detail = """onClick={() =>
                      setTrailerModal({
                        open: true,
                        id: selectedItem.trailer_youtube_id || "",
                        title
                      })
                    }"""
rep(old_detail, "onClick={() => openTrailer(selectedItem)}", "detail trailer button")
rep("""trailerId={trailerModal.id}
          title={trailerModal.title}
          onClose={() => setTrailerModal({ open: false, id: null, title: "" })}
          t={t}""",
    """trailerId={trailerModal.id}
          title={trailerModal.title}
          loading={trailerModal.loading}
          error={trailerModal.error}
          lang={lang}
          onClose={closeTrailer}
          t={t}""",
    "trailer modal props")

old_settings = """  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_settings", JSON.stringify(siteSettings));
    } catch {}
  }, [siteSettings]);"""
new_settings = """  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_settings", JSON.stringify(siteSettings));
    } catch {}
  }, [siteSettings]);

  useEffect(() => {
    const handleImageError = (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === "true") return;
      image.dataset.fallbackApplied = "true";
      image.src = "/images/poster-fallback.svg";
    };
    document.addEventListener("error", handleImageError, true);
    return () => document.removeEventListener("error", handleImageError, true);
  }, []);

  useEffect(() => {
    if (!firebaseReady || !auth) return;
    return onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminAuthenticated(false);
        return;
      }
      try {
        const token = await getIdTokenResult(user, true);
        const allowed = token.claims.admin === true;
        setAdminAuthenticated(allowed);
        if (!allowed) await signOut(auth);
      } catch {
        setAdminAuthenticated(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!firebaseReady || !db) return;
    let active = true;
    const loadArticles = async () => {
      try {
        const articleQuery = query(collection(db, "articles"), orderBy("createdAt", "desc"), limit(30));
        const snapshot = await getDocs(articleQuery);
        if (active && !snapshot.empty) {
          const remoteArticles = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
          setArticles([...remoteArticles, ...INITIAL_ARTICLES]);
        }
      } catch {
        console.warn("Firestore articles unavailable; using local editorial fallback.");
      }
    };
    loadArticles();
    return () => { active = false; };
  }, []);"""
rep(old_settings, new_settings, "image fallback and Firebase auth/Firestore")

rep("const handleAddArticle = (e) => {", "const handleAddArticle = async (e) => {", "async Firestore article handler")
old_add = """    setArticles((prev) => [newArt, ...prev]);
    setNewArticleTitle("");
    setNewArticleExcerpt("");
    showToast(t.common.savedSuccess);"""
new_add = """    if (!firebaseReady || !db || !adminAuthenticated) {
      showToast(lang === "ar" ? "النشر يحتاج اتصال Firebase وصلاحية مدير." : "Publishing requires Firebase and admin access.");
      return;
    }
    try {
      await addDoc(collection(db, "articles"), { ...newArt, createdAt: serverTimestamp() });
      setArticles((prev) => [newArt, ...prev]);
      setNewArticleTitle("");
      setNewArticleExcerpt("");
      showToast(t.common.savedSuccess);
    } catch {
      showToast(lang === "ar" ? "تعذر حفظ المقال في قاعدة البيانات." : "Could not save the article to Firestore.");
    }"""
rep(old_add, new_add, "Firestore article persistence")

s, n1 = re.subn(r'poster_path: m\.poster_path\s*\?[\s\S]*?:\s*"[^"]+",',
                'poster_path: m.poster_path ? "https://image.tmdb.org/t/p/w500" + m.poster_path : "/images/poster-fallback.svg",', s, count=1)
if n1: print("Patched: TMDB poster fallback")
s, n2 = re.subn(r'backdrop_path: m\.backdrop_path\s*\?[\s\S]*?:\s*"[^"]+",',
                'backdrop_path: m.backdrop_path ? "https://image.tmdb.org/t/p/original" + m.backdrop_path : "/images/backdrop-fallback.svg",', s, count=1)
if n2: print("Patched: TMDB backdrop fallback")

s = s.replace("adsEnabled: true,", "adsEnabled: false,")
s = s.replace("Ads currently paused (Add Publisher ID in Admin Panel)", "Ads disabled until approval, publisher setup and consent configuration")
s = s.replace("الإعلانات متوقفة حاليًا (أضف Publisher ID من لوحة الإدارة)", "الإعلانات متوقفة لحين الموافقة وربط رقم الناشر وإعداد الموافقة على ملفات الارتباط")

p.write_text(s, encoding="utf-8")
print("Phase 2 frontend patch complete.")
