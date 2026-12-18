from pathlib import Path
p=Path(r"C:\Users\Nada Khalil\Desktop\MANGA-CINEMA\src\App.tsx")
s=p.read_text(encoding="utf-8")

def rep(old,new,label):
    global s
    if old not in s: raise RuntimeError("Missing target: "+label)
    s=s.replace(old,new,1)
    print("Patched:",label)

rep("import { firebaseReady, auth, db, googleProvider, signInWithPopup, signOut, getIdTokenResult, onAuthStateChanged, collection, getDocs, query, orderBy, limit, addDoc, serverTimestamp } from './firebase';",
    "const firebaseConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN && import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID);",
    "lazy Firebase config")
rep('const [adminAuthenticated, setAdminAuthenticated] = useState(false);',
    'const [adminAuthenticated, setAdminAuthenticated] = useState(false);\n  const [firebaseClient, setFirebaseClient] = useState(null);',
    "Firebase client state")

old_fx = """  useEffect(() => {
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
          setArticles([...remoteArticles, ...INITIAL_ARTICLES] as any);
        }
      } catch {
        console.warn("Firestore articles unavailable; using local editorial fallback.");
      }
    };
    loadArticles();
    return () => { active = false; };
  }, []);"""
new_fx = """  useEffect(() => {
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
          const articleQuery = fb.query(fb.collection(fb.db, "articles"), fb.orderBy("createdAt", "desc"), fb.limit(30));
          const snapshot = await fb.getDocs(articleQuery);
          if (active && !snapshot.empty) {
            const remoteArticles = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setArticles([...remoteArticles, ...INITIAL_ARTICLES] as any);
          }
        } catch {
          console.warn("Firestore articles unavailable; using local editorial fallback.");
        }
      }
    }).catch(() => console.warn("Firebase client could not be loaded."));
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);"""
rep(old_fx,new_fx,"lazy Firebase auth and Firestore")

rep("""if (!firebaseReady || !auth) {""","""if (!firebaseConfigured) {""","Firebase login config guard")
rep("""const result = await signInWithPopup(auth, googleProvider);
      const token = await getIdTokenResult(result.user, true);""",
    """const fb = firebaseClient || await import("./firebase");
      if (!fb.auth) throw new Error("Firebase auth is unavailable");
      const result = await fb.signInWithPopup(fb.auth, fb.googleProvider);
      const token = await fb.getIdTokenResult(result.user, true);""",
    "lazy Google sign-in")
rep("await signOut(auth);","await fb.signOut(fb.auth);","lazy Firebase sign-out after failed admin claim")

rep("""if (!firebaseReady || !db || !adminAuthenticated) {""",
    """const fb = firebaseClient || (firebaseConfigured ? await import("./firebase") : null);
    if (!fb?.db || !adminAuthenticated) {""",
    "Firestore publish guard")
rep("""await addDoc(collection(db, "articles"), { ...newArt, createdAt: serverTimestamp() });""",
    """await fb.addDoc(fb.collection(fb.db, "articles"), { ...newArt, createdAt: fb.serverTimestamp() });""",
    "lazy Firestore article write")

rep('onClick={async () => { if (auth) await signOut(auth); setAdminAuthenticated(false); }}',
    'onClick={async () => { const fb = firebaseClient || (firebaseConfigured ? await import("./firebase") : null); if (fb?.auth) await fb.signOut(fb.auth); setAdminAuthenticated(false); }}',
    "lazy Firebase logout")
s=s.replace("{firebaseReady", "{firebaseConfigured")

# Fallbacks for absent src values; a capture-phase error handler handles broken URLs.
replacements = {
    "src={item.poster_path}": 'src={item.poster_path || "/images/poster-fallback.svg"}',
    "src={heroMovie.backdrop_path}": 'src={heroMovie.backdrop_path || "/images/backdrop-fallback.svg"}',
    "src={art.image}": 'src={art.image || "/images/poster-fallback.svg"}',
    "src={selectedItem.backdrop_path}": 'src={selectedItem.backdrop_path || "/images/backdrop-fallback.svg"}',
    "src={selectedItem.poster_path}": 'src={selectedItem.poster_path || "/images/poster-fallback.svg"}',
    "src={p.profile_path}": 'src={p.profile_path || "/images/poster-fallback.svg"}',
    "src={img}": 'src={img || "/images/backdrop-fallback.svg"}',
    "src={selectedPerson.profile_path}": 'src={selectedPerson.profile_path || "/images/poster-fallback.svg"}',
    "src={selectedArticle.image}": 'src={selectedArticle.image || "/images/backdrop-fallback.svg"}'
}
for old,new in replacements.items():
    s=s.replace(old,new)
print("Patched: explicit image src fallbacks")

start=s.index("// Safe Responsive AdSense Slot Component")
end=s.index("// Poster Card Component",start)
adslot="""// AdSense placeholder only. Real ads remain disabled until approval and consent setup.
const AdSlot = ({ settings, slotName, t }) => {
  if (!settings.adsEnabled) return null;
  return (
    <div className="w-full my-8 px-4 sm:px-0">
      <div className="max-w-5xl mx-auto rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-4 text-center">
        <span className="inline-block text-[10px] tracking-widest uppercase text-zinc-500 mb-1">{t.ads.placeholderLabel} • {slotName}</span>
        <p className="text-xs text-zinc-500 py-2">{t.ads.disabledNote}</p>
      </div>
    </div>
  );
};

"""
s=s[:start]+adslot+s[end:]
s=s.replace('{siteSettings.publisherId ? "متصل" : "جاهز للربط"}','"متوقف لحين الموافقة"')
s=s.replace('<label className="text-xs font-semibold text-zinc-300">Google AdSense Publisher ID</label>',
            '<label className="text-xs font-semibold text-zinc-300">Google AdSense Publisher ID (server .env)</label>')
s=s.replace('placeholder="ca-pub-XXXXXXXXXXXXXXXX"','placeholder="يُضبط في ADSENSE_PUBLISHER_ID داخل .env"')

p.write_text(s,encoding="utf-8")
print("Phase 2B complete.")
