const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;
const cache = new Map();
const inflight = new Map();
const API_CACHE_CONTROL = "public, max-age=60, stale-while-revalidate=240";
const allowedRoots = new Set(["trending", "movie", "tv", "person", "search", "genre", "discover", "configuration"]);
const safeSegment = /^[a-zA-Z0-9_-]+$/;
const allowedQueryKeys = new Set(["language", "page", "region", "include_adult", "query", "with_genres", "sort_by", "year", "primary_release_year", "first_air_date_year"]);

function securityHeaders(headers) {
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  headers.set("Content-Security-Policy", [
    "default-src 'self'",
    "script-src 'self' https://apis.google.com https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/ https://pagead2.googlesyndication.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data: https:",
    "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://securetoken.googleapis.com https://identitytoolkit.googleapis.com https://firebaseappcheck.googleapis.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://*.doubleclick.net",
    "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://*.google.com https://*.gstatic.com https://www.youtube-nocookie.com https://www.google.com/recaptcha/ https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "upgrade-insecure-requests"
  ].join("; "));
  return headers;
}

function responseWithSecurity(response, extraHeaders = {}) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(extraHeaders)) headers.set(key, value);
  securityHeaders(headers);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

async function tmdbProxy(url, env) {
  if (!env.TMDB_API_KEY) return Response.json({ error: "TMDB is not configured on the server." }, { status: 503 });
  const path = url.pathname.slice("/api/tmdb/".length).replace(/^\/+|\/+$/g, "");
  const parts = path.split("/");
  if (!path || parts.length > 4 || !allowedRoots.has(parts[0]) || parts.some(part => !safeSegment.test(part))) {
    return Response.json({ error: "Invalid TMDB endpoint." }, { status: 400 });
  }
  const query = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (!allowedQueryKeys.has(key) || value.length > 160) return Response.json({ error: "Invalid query parameter." }, { status: 400 });
    if (key === "page" && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 500)) return Response.json({ error: "Invalid page." }, { status: 400 });
    if (key === "language" && !/^[a-z]{2}-[A-Z]{2}$/.test(value)) return Response.json({ error: "Invalid language." }, { status: 400 });
    if (key === "region" && !/^[a-z]{2}$/i.test(value)) return Response.json({ error: "Invalid region." }, { status: 400 });
    if (key === "include_adult" && value !== "false") return Response.json({ error: "Adult content is disabled." }, { status: 400 });
    if (["year", "primary_release_year", "first_air_date_year"].includes(key) && !/^\d{4}$/.test(value)) return Response.json({ error: "Invalid year." }, { status: 400 });
    if (key === "with_genres" && !/^\d+(,\d+)*$/.test(value)) return Response.json({ error: "Invalid genre filter." }, { status: 400 });
    if (key === "query" && !value.trim()) return Response.json({ error: "Empty search query." }, { status: 400 });
    query.set(key, value);
  }
  query.set("api_key", env.TMDB_API_KEY);
  const cacheKey = path + "?" + [...query.entries()].filter(([key]) => key !== "api_key").sort().map(([key, value]) => key + "=" + value).join("&");
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return Response.json(cached.data, { headers: { "Cache-Control": API_CACHE_CONTROL } });
  let pending = inflight.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const upstream = await fetch("https://api.themoviedb.org/3/" + path + "?" + query.toString(), {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(8000)
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) throw new Error("TMDB upstream status " + upstream.status);
      cache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL_MS });
      while (cache.size > CACHE_MAX_ENTRIES) cache.delete(cache.keys().next().value);
      return data;
    })();
    inflight.set(cacheKey, pending);
  }
  try {
    const data = await pending;
    return Response.json(data, { headers: { "Cache-Control": API_CACHE_CONTROL } });
  } catch {
    if (cached) return Response.json(cached.data, { headers: { "Cache-Control": "no-store", "Warning": "110 - Response is stale" } });
    return Response.json({ error: "TMDB is temporarily unavailable." }, { status: 502 });
  } finally {
    if (inflight.get(cacheKey) === pending) inflight.delete(cacheKey);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = origin === (env.SITE_ORIGIN || "https://manga-cinema.vercel.app") ? origin : "";
    if (url.pathname.startsWith("/api/") && method === "OPTIONS") {
      const headers = new Headers({ "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", "Vary": "Origin" });
      if (allowedOrigin) headers.set("Access-Control-Allow-Origin", allowedOrigin);
      return responseWithSecurity(new Response(null, { status: allowedOrigin ? 204 : 403, headers }));
    }
    if (method !== "GET" && method !== "HEAD") {
      return responseWithSecurity(new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } }));
    }

    if (url.pathname === "/api/health") {
      return responseWithSecurity(Response.json({ ok: true, service: "manga-cinema-api", tmdbConfigured: Boolean(env.TMDB_API_KEY) }));
    }
    if (url.pathname.startsWith("/api/tmdb/")) {
      const count = Number(request.headers.get("CF-Connecting-IP") ? 1 : 1);
      void count;
      const apiResponse = await tmdbProxy(url, env);
      const headers = new Headers(apiResponse.headers);
      headers.set("Vary", "Origin");
      if (allowedOrigin) {
        headers.set("Access-Control-Allow-Origin", allowedOrigin);
        headers.set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
      }
      return responseWithSecurity(new Response(apiResponse.body, { status: apiResponse.status, headers }));
    }
    if (url.pathname.startsWith("/api/")) {
      return responseWithSecurity(Response.json({ error: "Not found." }, { status: 404 }));
    }
    if (url.pathname === "/googleccce1d37db8725a1.html") {
      const body = "google-site-verification: googleccce1d37db8725a1.html";
      return responseWithSecurity(new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }));
    }
    if (url.pathname === "/robots.txt") {
      const siteUrl = (env.SITE_URL || url.origin).replace(/\/+$/, "");
      const body = "User-agent: *\nAllow: /\nSitemap: " + siteUrl + "/sitemap.xml\n";
      return responseWithSecurity(new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } }));
    }
    if (url.pathname === "/sitemap.xml") {
      const siteUrl = (env.SITE_URL || url.origin).replace(/\/+$/, "");
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}/</loc>\n  </url>\n</urlset>`;
      return new Response(xml, { status: 200, headers: { "Content-Type": "application/xml", "Cache-Control": "no-cache, no-store, must-revalidate", "X-Content-Type-Options": "nosniff" } });
    }
    if (url.pathname === "/ads.txt") {
      const publisherId = (env.ADSENSE_PUBLISHER_ID || "").replace(/^ca-/, "");
      const body = /^pub-[0-9]{8,}$/.test(publisherId)
        ? "google.com, " + publisherId + ", DIRECT, f08c47fec0942fa0\n"
        : "# AdSense is not activated. Add the approved publisher ID after account approval.\n";
      return responseWithSecurity(new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } }));
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (url.pathname === "/" && assetResponse.ok) {
      let html = await assetResponse.text();
      html = html.replaceAll("__GOOGLE_SITE_VERIFICATION__", env.GOOGLE_SITE_VERIFICATION || "");
      html = html.replaceAll("__CANONICAL_URL__", (env.SITE_URL || url.origin).replace(/\/+$/, "") + "/");
      return responseWithSecurity(new Response(html, { status: assetResponse.status, headers: assetResponse.headers }), { "Cache-Control": "no-cache" });
    }
    return responseWithSecurity(assetResponse);
  }
};



