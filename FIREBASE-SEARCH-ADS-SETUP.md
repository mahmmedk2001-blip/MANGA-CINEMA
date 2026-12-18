# MANGA CINEMA: Firebase, Google Search and AdSense

## Firebase project connection
1. Create a dedicated Firebase project for MANGA CINEMA and add a Web App.
2. Enable Authentication > Google and add the final HTTPS domain to Authorized domains.
3. Create Cloud Firestore in production mode.
4. Copy the Web App config into the matching VITE_FIREBASE_* fields in the local .env file. These browser config values are public identifiers, not admin secrets. Restrict the Firebase API key to required APIs and authorized domains.
5. Install/use Firebase CLI: `npx firebase-tools login`, then `npx firebase-tools use --add`, then `npx firebase-tools deploy --only firestore:rules`.
6. To grant administrator access, get the signed-in user's Firebase Auth UID. Keep a service-account JSON outside this repository, set GOOGLE_APPLICATION_CREDENTIALS to its path and FIREBASE_ADMIN_UID to that UID, then run `npm run firebase:grant-admin`. Never expose or commit the service-account file.
7. Configure Firebase App Check and put the site key in VITE_FIREBASE_APPCHECK_SITE_KEY. It initializes on production builds when configured.

## Google Search Console
1. Configure the final domain and deploy over HTTPS.
2. Add a Domain property in Search Console and verify using the DNS TXT record Google provides, or choose URL-prefix HTML verification.
3. For HTML meta verification, place the exact token value in GOOGLE_SITE_VERIFICATION.
4. Set SITE_URL to the canonical HTTPS origin without a trailing slash.
5. Submit https://YOUR-DOMAIN/sitemap.xml. The current app is still a client-side SPA with one stable route; individual film/person/article URLs need URL routing plus prerendering or server rendering before they can be listed as separate search pages.

## Google AdSense
- Ads remain disabled by default. The /ads.txt endpoint generates the Google seller line only after ADSENSE_PUBLISHER_ID is configured.
- Do not activate ad code until the site is approved, a consent-management solution suitable for your visitors is configured, and real ad-slot IDs are supplied. Keep VITE_ADSENSE_CMP_READY=false until the certified CMP is actually installed and tested.
- After approval, set ADSENSE_PUBLISHER_ID to pub-..., VITE_ADSENSE_CLIENT to ca-pub-..., and the two slot IDs in VITE_ADSENSE_SLOT_HOME and VITE_ADSENSE_SLOT_DETAIL.
- A parent/guardian who meets Google's account requirements must manage the AdSense account and payment profile for a minor publisher.
- Never buy traffic, click your own ads, or ask anyone to click them.
