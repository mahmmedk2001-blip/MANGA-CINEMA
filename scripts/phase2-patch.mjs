import fs from 'node:fs';
const file = new URL('../src/App.tsx', import.meta.url);
let s = fs.readFileSync(file, 'utf8');
function replaceOnce(from, to, label) {
  if (!s.includes(from)) throw new Error('Patch target not found: ' + label);
  s = s.replace(from, to);
  console.log('Patched: ' + label);
}

replaceOnce("import React, { useState, useEffect, useMemo } from 'react';",
"import React, { useState, useEffect, useMemo, useRef } from 'react';\nimport { firebaseReady, auth, db, googleProvider, signInWithPopup, signOut, getIdTokenResult, onAuthStateChanged, collection, getDocs, query, orderBy, limit, addDoc, serverTimestamp } from './firebase';",
"React refs and Firebase imports");

const oldModal = String.raw\`// YouTube Embed Modal
const TrailerModal = ({ trailerId, title, onClose, t }) => {
  if (trailerId === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm sm:text-base">
            <Play className="w-4 h-4 fill-amber-400" />
            <span className="truncate">{title}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black flex items-center justify-center">
          {trailerId ? (
            <iframe
              className="w-full h-full"
              src={\`https://www.youtube-nocookie.com/embed/\${trailerId}?autoplay=1&rel=0\`}
              title={title}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="text-center p-8 max-w-md">
              <Film className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-300 font-medium">{t.details.noTrailer}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};\`;
const newModal = String.raw\`// YouTube Embed Modal: loads only after a real YouTube trailer is found.
const TrailerModal = ({ trailerId, title, onClose, t, loading, error }) => {
  if (trailerId === null && !loading && !error) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-6 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="relative w-full max-w-5xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-b border-zinc-800 bg-zinc-900/80">
          <div className="min-w-0 flex items-center gap-2.5 text-amber-400 font-bold text-sm sm:text-base">
            <Play className="w-4 h-4 shrink-0 fill-amber-400" />
            <span className="truncate">{title}</span>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label={lang === "ar" ? "إغلاق مشغل التريلر" : "Close trailer"}
          >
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
            <iframe
              className="absolute inset-0 w-full h-full"
              src={\`https://www.youtube-nocookie.com/embed/\${trailerId}?autoplay=1&rel=0&modestbranding=1\`}
              title={title}
              frameBorder="0"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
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
};\`;
replaceOnce(oldModal, newModal, 'trailer modal with loading and fallback states');

replaceOnce('const [trailerModal, setTrailerModal] = useState({ open: false, id: null, title: "" });',
'const [trailerModal, setTrailerModal] = useState({ open: false, id: null, title: "", loading: false, error: false });\n  const trailerRequestRef = useRef(0);',
'trailer modal state and request guard');

const oldTitleEffect = String.raw\`  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.title = siteSettings.seoTitle || "MANGA CINEMA";
  }, [lang, isRTL, siteSettings.seoTitle]);\`;
const newTitleEffect = String.raw\`  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    const routeTitle = route === "home" ? (lang === "ar" ? "اكتشف الأفلام والمسلسلات" : "Discover Movies & TV") :
      route === "movies" ? t.nav.movies : route === "tv" ? t.nav.tv :
      route === "people" ? t.nav.people : route === "news" ? t.nav.news :
      route === "detail" && selectedItem ? (lang === "ar" ? selectedItem.title_ar : selectedItem.title_en) :
      route === "person" && selectedPerson ? (lang === "ar" ? selectedPerson.name_ar : selectedPerson.name) : t.brand;
    document.title = \`\${routeTitle} | MANGA CINEMA\`;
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
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", document.title);
    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", description);
  }, [lang, isRTL, route, selectedItem, selectedPerson, t.brand, t.nav, siteSettings.seoTitle]);\`;
replaceOnce(oldTitleEffect, newTitleEffect, 'dynamic page metadata');

const oldToast = String.raw\`  const showToast = (msg) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(""), 3000);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    setAdminAuthenticated(false);
    setAdminError(lang === "ar"
      ? "لوحة الإدارة غير مفعّلة حتى إعداد تسجيل دخول آمن من الخادم."
      : "Admin access is disabled until server-side authentication is configured.");
  };\`;
const newToast = String.raw\`  const showToast = (msg) => {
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
      const response = await fetchFromTMDB(\`\${mediaType}/\${item.id}/videos\`, { language });
      const found = Array.isArray(response?.results) ? response.results : [];
      videos = found.filter(video =>
        video.site === "YouTube" &&
        /^[A-Za-z0-9_-]{6,}$/.test(video.key || "") &&
        ["Trailer", "Teaser"].includes(video.type)
      );
      if (videos.length) break;
    }

    videos.sort((a, b) => {
      const score = video => (video.type === "Trailer" ? 4 : 0) + (video.official ? 2 : 0) + (video.iso_639_1 === "en" ? 1 : 0);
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
    } catch (error) {
      setAdminError(lang === "ar"
        ? "تعذر تسجيل الدخول. تحقق من إعداد Google Authentication في Firebase."
        : "Sign-in failed. Check Firebase Google Authentication settings.");
    }
  };\`;
replaceOnce(oldToast, newToast, 'secure Firebase Google admin login and trailer resolver');

const oldLoginInput = String.raw\`          <input
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            placeholder={t.admin.passwordPlaceholder}
            className="w-full px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-700 text-white focus:outline-none focus:border-amber-500"
          />\`;
replaceOnce(oldLoginInput, String.raw\`          <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400 leading-relaxed">
            {firebaseReady
              ? (lang === "ar" ? "الدخول محمي بحساب Google وصلاحية مدير موثقة من Firebase." : "Admin access uses Google sign-in and a server-issued Firebase admin claim.")
              : (lang === "ar" ? "أكمل إعداد Firebase أولًا لتفعيل تسجيل دخول الإدارة." : "Complete Firebase setup to enable admin sign-in.")}
          </div>\`, 'replace password field with Firebase sign-in info');

replaceOnce('{t.admin.loginBtn}',
'{lang === "ar" ? "تسجيل الدخول باستخدام Google" : "Continue with Google"}',
'Google admin sign-in button label');

replaceOnce('onClick={() => setAdminAuthenticated(false)}',
'onClick={async () => { if (auth) await signOut(auth); setAdminAuthenticated(false); }}',
'Firebase admin logout');

replaceOnce('onClick={() =>\\n                  setTrailerModal({\\n                    open: true,\\n                    id: heroMovie.trailer_youtube_id || "",\\n                    title: lang === "ar" ? heroMovie.title_ar : heroMovie.title_en\\n                  })\\n                }',
'onClick={() => openTrailer(heroMovie)}',
'home hero trailer click');

replaceOnce('onClick={() =>\\n                      setTrailerModal({\\n                        open: true,\\n                        id: selectedItem.trailer_youtube_id || "",\\n                        title\\n                      })\\n                    }',
'onClick={() => openTrailer(selectedItem)}',
'detail trailer click');

replaceOnce('trailerId={trailerModal.id}\\n          title={trailerModal.title}\\n          onClose={() => setTrailerModal({ open: false, id: null, title: "" })}\\n          t={t}',
'trailerId={trailerModal.id}\\n          title={trailerModal.title}\\n          loading={trailerModal.loading}\\n          error={trailerModal.error}\\n          onClose={closeTrailer}\\n          t={t}',
'modal loading and close props');

replaceOnce('poster_path: m.poster_path\\n            ? \`https://image.tmdb.org/t/p/w500\${m.poster_path}\`\\n            : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&q=80",',
'poster_path: m.poster_path\\n            ? \`https://image.tmdb.org/t/p/w500\${m.poster_path}\`\\n            : "/images/poster-fallback.svg",',
'poster fallback for missing TMDB posters');

replaceOnce('backdrop_path: m.backdrop_path\\n            ? \`https://image.tmdb.org/t/p/original\${m.backdrop_path}\`\\n            : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80",',
'backdrop_path: m.backdrop_path\\n            ? \`https://image.tmdb.org/t/p/original\${m.backdrop_path}\`\\n            : "/images/backdrop-fallback.svg",',
'backdrop fallback for missing TMDB backdrops');

replaceOnce('const [adminPassword, setAdminPassword] = useState("");', 'const [adminPassword, setAdminPassword] = useState("");', 'retain unused legacy state compatibility');

const oldUseEffect = String.raw\`  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_settings", JSON.stringify(siteSettings));
    } catch {}
  }, [siteSettings]);\`;
const newUseEffect = String.raw\`  useEffect(() => {
    try {
      localStorage.setItem("manga_cinema_settings", JSON.stringify(siteSettings));
    } catch {}
  }, [siteSettings]);

  // Any remote image that fails is replaced with a local branded fallback.
  useEffect(() => {
    const handleImageError = (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || image.dataset.fallbackApplied === "true") return;
      image.dataset.fallbackApplied = "true";
      image.src = image.classList.contains("rounded-full")
        ? "/images/poster-fallback.svg"
        : "/images/poster-fallback.svg";
    };
    document.addEventListener("error", handleImageError, true);
    return () => document.removeEventListener("error", handleImageError, true);
  }, []);

  // Restore Firebase admin state on refresh. Only a trusted custom claim grants access.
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

  // Public editorial articles are read from Firestore when Firebase is configured.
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
      } catch (error) {
        console.warn("Firestore articles unavailable; using local editorial fallback.");
      }
    };
    loadArticles();
    return () => { active = false; };
  }, []);\`;
replaceOnce(oldUseEffect, newUseEffect, 'image recovery and Firebase state/articles');

const oldAddArticle = String.raw\`    setArticles((prev) => [newArt, ...prev]);
    setNewArticleTitle("");
    setNewArticleExcerpt("");
    showToast(t.common.savedSuccess);\`;
const newAddArticle = String.raw\`    if (!firebaseReady || !db || !adminAuthenticated) {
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
    }\`;
replaceOnce(oldAddArticle, newAddArticle, 'save articles to Firestore');

replaceOnce('adsEnabled: true,', 'adsEnabled: false,', 'disable ads until approved');
replaceOnce('Ads currently paused (Add Publisher ID in Admin Panel)', 'Ads are disabled until approval, publisher setup and consent configuration', 'update ads disabled note');
replaceOnce('الإعلانات متوقفة حاليًا (أضف Publisher ID من لوحة الإدارة)', 'الإعلانات متوقفة لحين الموافقة وربط رقم الناشر وإعداد الموافقة على ملفات الارتباط', 'update Arabic ads disabled note');

fs.writeFileSync(file, s, 'utf8');
console.log('Phase 2 frontend patches completed.');
