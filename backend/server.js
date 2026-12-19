import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const app = express();
const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 8787);
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '');
const GOOGLE_SITE_VERIFICATION = process.env.GOOGLE_SITE_VERIFICATION || '';
const ADSENSE_PUBLISHER_ID = (process.env.ADSENSE_PUBLISHER_ID || '').replace(/^ca-/, '');
const cache = new Map();
const inflight = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 500;
const API_CACHE_CONTROL = 'public, max-age=60, stale-while-revalidate=240';

app.disable('x-powered-by');
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
});
app.use(compression({ threshold: 1024, level: 6 }));
app.use(helmet({
  // Firebase Auth popup needs the opener relationship preserved across Google sign-in.
  crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://apis.google.com', 'https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/', 'https://pagead2.googlesyndication.com'],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'https://*.googleapis.com', 'https://*.firebaseio.com', 'https://securetoken.googleapis.com', 'https://identitytoolkit.googleapis.com', 'https://firebaseappcheck.googleapis.com', 'https://pagead2.googlesyndication.com', 'https://googleads.g.doubleclick.net', 'https://*.doubleclick.net'],
      frameSrc: ["'self'", 'https://*.firebaseapp.com', 'https://accounts.google.com', 'https://*.google.com', 'https://*.gstatic.com', 'https://www.youtube-nocookie.com', 'https://www.google.com/recaptcha/', 'https://googleads.g.doubleclick.net', 'https://tpc.googlesyndication.com'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      upgradeInsecureRequests: []
    }
  }
}));
if (process.env.CORS_ORIGIN) {
  const origins = process.env.CORS_ORIGIN.split(',').map(value => value.trim()).filter(Boolean);
  app.use(cors({ origin: origins }));
}
app.use(express.json({ limit: '32kb' }));
app.use('/api', rateLimit({
  windowMs: 60_000,
  limit: 90,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => res.status(429).json({ error: 'Too many requests. Please wait and try again.', requestId: req.requestId })
}));

app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, service: 'manga-cinema-api', tmdbConfigured: Boolean(TMDB_API_KEY) });
});

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send('User-agent: *\nAllow: /\n' + (SITE_URL ? 'Sitemap: ' + SITE_URL + '/sitemap.xml\n' : ''));
});

app.get('/sitemap.xml', (_req, res) => {
  if (!SITE_URL || !/^https:\/\//i.test(SITE_URL)) {
    return res.status(503).type('text/plain').send('Set SITE_URL to the final HTTPS domain before submitting the sitemap.');
  }
  const lastmod = new Date().toISOString().slice(0, 10);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    '<url><loc>' + SITE_URL + '/</loc><lastmod>' + lastmod + '</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>' +
    '</urlset>';
  res.type('application/xml').send(xml);
});

app.get('/ads.txt', (_req, res) => {
  if (!/^pub-[0-9]{8,}$/.test(ADSENSE_PUBLISHER_ID)) {
    return res.type('text/plain').send('# AdSense is not activated. Add the approved publisher ID to ADSENSE_PUBLISHER_ID after account approval.\n');
  }
  res.type('text/plain').send('google.com, ' + ADSENSE_PUBLISHER_ID + ', DIRECT, f08c47fec0942fa0\n');
});

const allowedRoots = new Set(['trending', 'movie', 'tv', 'person', 'search', 'genre', 'discover', 'configuration']);
const safeSegment = /^[a-zA-Z0-9_-]+$/;
const allowedQueryKeys = new Set(['language', 'page', 'region', 'include_adult', 'query', 'with_genres', 'sort_by', 'year', 'primary_release_year', 'first_air_date_year']);

app.get('/api/tmdb/*', async (req, res) => {
  if (!TMDB_API_KEY) return res.status(503).json({ error: 'TMDB is not configured on the server.' });
  const path = (req.params[0] || '').replace(/^\/+|\/+$/g, '');
  const parts = path.split('/');
  if (!path || parts.length > 4 || !allowedRoots.has(parts[0]) || parts.some(part => !safeSegment.test(part))) {
    return res.status(400).json({ error: 'Invalid TMDB endpoint.' });
  }
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query)) {
    if (!allowedQueryKeys.has(key) || typeof value !== 'string' || value.length > 160) {
      return res.status(400).json({ error: 'Invalid query parameter.' });
    }
    if (key === 'page' && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 500)) return res.status(400).json({ error: 'Invalid page.' });
    if (key === 'language' && !/^[a-z]{2}-[A-Z]{2}$/.test(value)) return res.status(400).json({ error: 'Invalid language.' });
    if (key === 'region' && !/^[a-z]{2}$/i.test(value)) return res.status(400).json({ error: 'Invalid region.' });
    if (key === 'include_adult' && value !== 'false') return res.status(400).json({ error: 'Adult content is disabled.' });
    if (['year', 'primary_release_year', 'first_air_date_year'].includes(key) && !/^\d{4}$/.test(value)) return res.status(400).json({ error: 'Invalid year.' });
    if (key === 'with_genres' && !/^\d+(,\d+)*$/.test(value)) return res.status(400).json({ error: 'Invalid genre filter.' });
    if (key === 'query' && value.trim().length < 1) return res.status(400).json({ error: 'Empty search query.' });
    query.set(key, value);
  }
  query.set('api_key', TMDB_API_KEY);
  const cacheKey = path + '?' + [...query.entries()].filter(([key]) => key !== 'api_key').sort().map(([key, value]) => key + '=' + value).join('&');
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.set('Cache-Control', API_CACHE_CONTROL);
    return res.json(cached.data);
  }
  let pending = inflight.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const upstream = await fetch('https://api.themoviedb.org/3/' + path + '?' + query.toString(), {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(8_000)
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) throw new Error('TMDB upstream status ' + upstream.status);
      cache.set(cacheKey, { data, expiresAt: Date.now() + CACHE_TTL_MS });
      while (cache.size > CACHE_MAX_ENTRIES) cache.delete(cache.keys().next().value);
      return data;
    })();
    inflight.set(cacheKey, pending);
  }
  try {
    const data = await pending;
    res.set('Cache-Control', API_CACHE_CONTROL);
    return res.json(data);
  } catch {
    if (cached) {
      res.set('Cache-Control', 'no-store');
      res.set('Warning', '110 - Response is stale');
      return res.json(cached.data);
    }
    return res.status(502).json({ error: 'TMDB is temporarily unavailable.' });
  } finally {
    if (inflight.get(cacheKey) === pending) inflight.delete(cacheKey);
  }
});

// Inject Search Console verification and the canonical URL only on the production server.
app.get('/', async (_req, res, next) => {
  try {
    let html = await readFile(resolve(distDir, 'index.html'), 'utf8');
    html = html.replaceAll('__GOOGLE_SITE_VERIFICATION__', GOOGLE_SITE_VERIFICATION);
    html = html.replaceAll('__CANONICAL_URL__', SITE_URL ? SITE_URL + '/' : '/');
    res.set('Cache-Control', 'no-cache');
    res.type('html').send(html);
  } catch (error) {
    next(error);
  }
});

app.use('/assets', express.static(resolve(distDir, 'assets'), { maxAge: '1y', immutable: true, etag: true }));
app.use(express.static(distDir, {
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('index.html')) res.setHeader('Cache-Control', 'no-cache');
    else res.setHeader('Cache-Control', 'public, max-age=3600');
  }
}));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found.' });
  res.sendFile(resolve(distDir, 'index.html'), error => error && next(error));
});

app.use((error, req, res, _next) => {
  const status = Number(error?.status || error?.statusCode || 500);
  const safeStatus = status >= 400 && status < 600 ? status : 500;
  console.error('MANGA CINEMA request failed:', { requestId: req.requestId, status: safeStatus, message: error?.message || 'unknown error' });
  if (res.headersSent) return;
  res.status(safeStatus).json({ error: safeStatus >= 500 ? 'An unexpected server error occurred.' : 'The request could not be processed.', requestId: req.requestId });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('MANGA CINEMA server listening on port ' + PORT);
});
