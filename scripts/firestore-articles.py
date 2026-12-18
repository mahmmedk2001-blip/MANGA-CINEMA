from pathlib import Path
p=Path(r"C:\Users\Nada Khalil\Desktop\MANGA-CINEMA\src\App.tsx")
s=p.read_text(encoding="utf-8")
old='''      await fb.addDoc(fb.collection(fb.db, "articles"), { ...newArt, createdAt: fb.serverTimestamp() });
      setArticles((prev) => [newArt, ...prev]);'''
new='''      const savedRef = await fb.addDoc(fb.collection(fb.db, "articles"), { ...newArt, createdAt: fb.serverTimestamp() });
      const savedArticle = { ...newArt, id: savedRef.id };
      setArticles((prev) => [savedArticle, ...prev]);'''
if old not in s: raise RuntimeError("Firestore article add block missing")
s=s.replace(old,new,1)

marker='''  // ============================================================================
  // 6. VIEW RENDERERS
  // ============================================================================'''
fn='''  const handleDeleteArticle = async (article) => {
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

'''+marker
if marker not in s: raise RuntimeError("View renderer insertion point missing")
s=s.replace(marker,fn,1)
old_button='onClick={() => setArticles((prev) => prev.filter((x) => x.id !== art.id))}'
if old_button not in s: raise RuntimeError("Delete button handler missing")
s=s.replace(old_button,'onClick={() => handleDeleteArticle(art)}',1)

# Use wide fallback art for failed wide/hero images, portrait fallback for posters and profiles.
old_handler='''      image.dataset.fallbackApplied = "true";
      image.src = "/images/poster-fallback.svg";'''
new_handler='''      image.dataset.fallbackApplied = "true";
      const wideImage = image.classList.contains("aspect-video") || image.classList.contains("absolute");
      image.src = wideImage ? "/images/backdrop-fallback.svg" : "/images/poster-fallback.svg";'''
if old_handler not in s: raise RuntimeError("Image fallback handler missing")
s=s.replace(old_handler,new_handler,1)

p.write_text(s,encoding="utf-8")
print("Firestore article create/delete and aspect-aware image fallback patched.")
