from pathlib import Path
p=Path(r"C:\Users\Nada Khalil\Desktop\MANGA-CINEMA\src\App.tsx")
s=p.read_text(encoding="utf-8")
old="""              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">Google AdSense Publisher ID (server .env)</label>
                <input
                  type="text"
                  value={siteSettings.publisherId}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, publisherId: e.target.value })
                  }
                  placeholder="يُضبط في ADSENSE_PUBLISHER_ID داخل .env"
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono text-sm"
                />
              </div>"""
new="""              <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-xs text-zinc-400 leading-relaxed">
                رقم الناشر وملف ads.txt يُضبطان من ملف .env على الخادم، وليس من لوحة المتصفح. لن يتم تحميل سكربت الإعلانات إلا بعد الموافقة، وإضافة Client ID وSlot IDs، وتأكيد إعداد CMP معتمد.
              </div>"""
if old not in s: raise RuntimeError("Publisher ID input block not found")
s=s.replace(old,new,1)
s=s.replace("لن يتم عرض إعلانات فعلية إلا بعد إدخال Publisher ID حقيقي.","هذه مفاتيح تشغيل أماكن الإعلانات فقط. الإعلانات الفعلية متوقفة حتى الموافقة وإعداد CMP معتمد.")
p.write_text(s,encoding="utf-8")
print("Removed misleading local Publisher ID input and clarified server-side setup.")
