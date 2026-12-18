import fs from 'node:fs';
const file = new URL('../src/App.tsx', import.meta.url);
let s = fs.readFileSync(file, 'utf8');
function sub(from, to, label) {
  if (!s.includes(from)) throw new Error('Missing target: ' + label);
  s = s.replace(from, to);
  console.log('Patched: ' + label);
}
sub(`async function fetchFromTMDB(endpoint, apiKey, params = {}) {
  if (!apiKey || apiKey.trim().length < 10) {
    return null; // Gracefully use rich fallback catalog
  }
  const cacheKey = \`\${endpoint}?\${JSON.stringify(params)}\`;
  if (apiCache.has(cacheKey)) {
    return apiCache.get(cacheKey);
  }
  try {
    const query = new URLSearchParams({ api_key: apiKey.trim(), ...params }).toString();
    const res = await fetch(\`https://api.themoviedb.org/3\${endpoint}?\${query}\`);
    if (!res.ok) throw new Error(\`TMDB HTTP \${res.status}\`);
    const data = await res.json();
    apiCache.set(cacheKey, data);
    return data;
  } catch (err) {
    console.warn("TMDB API Request Warning (falling back gracefully):", err.message);
    return null;
  }
}`, `async function fetchFromTMDB(endpoint, params = {}) {
  const normalized = endpoint.replace(/^\\/+/, "");
  const cacheKey = \`\${normalized}?\${JSON.stringify(params)}\`;
  if (apiCache.has(cacheKey)) return apiCache.get(cacheKey);
  try {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(\`/api/tmdb/\${normalized}\${query ? "?" + query : ""}\`);
    if (!response.ok) throw new Error(\`TMDB proxy HTTP \${response.status}\`);
    const data = await response.json();
    apiCache.set(cacheKey, data);
    return data;
  } catch (err) {
    console.warn("TMDB proxy unavailable; using fallback catalog.", err.message);
    return null;
  }
}`, 'server-side TMDB proxy');
sub(`            tmdbApiKey: "",  // Never hardcoded! User can optionally supply via Admin Panel
`, '', 'remove client API key default');
sub(`        tmdbApiKey: "",
`, '', 'remove client API key fallback');
sub(`  // Optional Live TMDB sync if API key is provided in Admin Settings
  useEffect(() => {
    let active = true;
    async function syncLiveTMDB() {
      if (!siteSettings.tmdbApiKey) {
        setLiveCatalog([]);
        return;
      }
      setIsLoading(true);
      const data = await fetchFromTMDB("/trending/movie/week", siteSettings.tmdbApiKey, {
        language: lang === "ar" ? "ar-SA" : "en-US"
      });`, `  // Live catalog is fetched through the private server proxy.
  useEffect(() => {
    let active = true;
    async function syncLiveTMDB() {
      setIsLoading(true);
      const data = await fetchFromTMDB("trending/movie/week", {
        language: lang === "ar" ? "ar-SA" : "en-US"
      });`, 'proxy-based catalog loading');
sub(`  }, [siteSettings.tmdbApiKey, lang]);`, `  }, [lang]);`, 'remove key from effect dependency');
sub(`    if (adminPassword === "admin123") {
      setAdminAuthenticated(true);
      setAdminError("");
    } else {
      setAdminError(t.admin.wrongPass);
    }`, `    setAdminAuthenticated(false);
    setAdminError(lang === "ar"
      ? "لوحة الإدارة غير مفعّلة حتى إعداد تسجيل دخول آمن من الخادم."
      : "Admin access is disabled until server-side authentication is configured.");`, 'disable hardcoded admin login');
sub(`loginPrompt: "يرجى إدخال كلمة المرور للمتابعة (التجريبية: admin123)",`, `loginPrompt: "تسجيل دخول الإدارة غير مفعّل في النسخة الحالية.",`, 'remove Arabic demo password');
sub(`loginPrompt: "Please enter the password to continue (Demo: admin123)",`, `loginPrompt: "Admin sign-in is disabled in this preview build.",`, 'remove English demo password');
const oldPanel = `              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 leading-relaxed">
                <strong>ملاحظة أمنية:</strong> لا يتم تخزين أي مفاتيح API داخل الشفرة المصدرية. يمكنك إدخال مفتاح TMDB هنا لتجربة جلب البيانات الحية مباشرة في المتصفح أثناء المعاينة.
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-300">TMDB API Key (Optional Live Fetch)</label>
                <input
                  type="password"
                  value={siteSettings.tmdbApiKey}
                  onChange={(e) =>
                    setSiteSettings({ ...siteSettings, tmdbApiKey: e.target.value })
                  }
                  placeholder="أدخل مفتاح TMDB API..."
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-white font-mono text-sm"
                />
              </div>`;
sub(oldPanel, `              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed">
                مفاتيح TMDB محفوظة على الخادم فقط، ولا تُدخل أو تُعرض داخل المتصفح. يتم جلب البيانات عبر API proxy مع تحقق من المسارات وتحديد معدل الطلبات.
              </div>`, 'remove browser API key field');
fs.writeFileSync(file, s, 'utf8');
