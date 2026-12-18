from pathlib import Path
p=Path(r"C:\Users\Nada Khalil\Desktop\MANGA-CINEMA\src\App.tsx")
s=p.read_text(encoding="utf-8")

# Keep all static imports together at the top of the module.
line="const firebaseConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_AUTH_DOMAIN && import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID);\n"
if line in s:
    s=s.replace(line,"",1)
    marker="} from 'lucide-react';\n"
    if marker not in s: raise RuntimeError("Lucide import end not found")
    s=s.replace(marker,marker+"\n"+line,1)

# Escape closes the modal and restore the page scroll position.
marker="""  const closeTrailer = () => {
    trailerRequestRef.current += 1;
    setTrailerModal({ open: false, id: null, title: "", loading: false, error: false });
  };"""
addition=marker+"""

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
  }, [trailerModal.open]);"""
if marker not in s: raise RuntimeError("Trailer close function not found")
s=s.replace(marker,addition,1)

# Add actual AdSense loader, but fail closed unless publisher, slot and a certified CMP are configured.
start=s.index("// AdSense placeholder only.")
end=s.index("// Poster Card Component",start)
adslot="""// AdSense integration remains fail-closed until approval, real slots and a certified CMP are configured.
const AdSlot = ({ settings, slotName, t }) => {
  const client = import.meta.env.VITE_ADSENSE_CLIENT || "";
  const cmpReady = import.meta.env.VITE_ADSENSE_CMP_READY === "true";
  const slot = slotName.includes("Home")
    ? (import.meta.env.VITE_ADSENSE_SLOT_HOME || "")
    : (import.meta.env.VITE_ADSENSE_SLOT_DETAIL || "");
  const ready = Boolean(settings.adsEnabled && client.startsWith("ca-pub-") && slot && cmpReady);

  useEffect(() => {
    if (!ready) return;
    let script = document.querySelector('script[data-manga-adsense="true"]');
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

  if (!settings.adsEnabled) return null;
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

"""
s=s[:start]+adslot+s[end:]
p.write_text(s,encoding="utf-8")
print("Moved config constant, added Escape/scroll handling, and guarded AdSense loader.")
