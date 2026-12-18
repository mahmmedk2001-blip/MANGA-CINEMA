# Backend notes

- API keys stay on the server in the root `.env`.
- `GET /api/health` reports whether TMDB is configured without exposing the key.
- `GET /api/tmdb/<approved-path>` proxies approved TMDB endpoints with input validation, rate limiting, and a short in-memory cache.
- Keep `.env` out of Git. Never use a `VITE_*` prefix for secrets.
- This is a starter proxy, not a complete production admin/auth system.
