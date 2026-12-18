# MANGA CINEMA

Arabic/English cinema discovery website with a React frontend and Express API.

## Local run
- Node.js 20.19+ or 22.12+
- `npm install`
- Copy the required values from `.env.example` into the private local `.env` file.
- Development: `npm run dev`
- Production build: `npm run build`
- Production server: `npm start` (after a successful build)

## Trailer and images
- Trailer IDs are looked up from TMDB movie/TV video endpoints.
- Official YouTube trailers are preferred, with English fallback when the selected language has no video.
- Playback uses the privacy-enhanced YouTube embed in an accessible modal.
- Failed or absent poster/backdrop URLs use local SVG fallbacks.

## Firebase
- Firebase Web App config is read from `VITE_FIREBASE_*` environment variables.
- Google sign-in is used for the admin dashboard.
- Admin access requires a trusted Firebase custom claim: `admin: true`.
- Firestore rules are in `firestore.rules`; article writes/deletes require the admin claim.
- App Check initializes in production when `VITE_FIREBASE_APPCHECK_SITE_KEY` is set.
- Admin claim helper: `npm run firebase:grant-admin`. Keep the service-account JSON outside this repository.

## Google Search
- Set `SITE_URL` to the final HTTPS domain.
- Set `GOOGLE_SITE_VERIFICATION` to the Search Console HTML verification token when using that method.
- The Express server generates `/robots.txt` and `/sitemap.xml`.
- Current navigation is still a client-side SPA; unique indexable film/person/article pages require real URL routing plus prerendering or server rendering.

## AdSense
- Ad slots are disabled by default.
- `/ads.txt` is generated from server-side `ADSENSE_PUBLISHER_ID`.
- Real ads require approval, client/slot IDs and a suitable certified CMP before setting `VITE_ADSENSE_CMP_READY=true`.
- AdSense account and payments must be handled by an eligible adult/parent or guardian for a minor publisher.

## Security
- Never commit `.env`, service-account JSON, private keys or tokens.
- TMDB keys stay server-side and are not exposed through Vite variables.
- Firebase browser config is public by design; restrict its API key and enforce Firestore rules/App Check.
