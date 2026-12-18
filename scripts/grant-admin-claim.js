import 'dotenv/config';
import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const uid = process.env.FIREBASE_ADMIN_UID;
if (!uid) {
  console.error('Missing FIREBASE_ADMIN_UID. Use the Firebase Auth user UID, not an email address.');
  process.exit(1);
}
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Missing GOOGLE_APPLICATION_CREDENTIALS. Point it to a private service-account JSON outside the repository.');
  process.exit(1);
}

initializeApp({ credential: applicationDefault() });
await getAuth().setCustomUserClaims(uid, { admin: true });
console.log('Admin claim assigned. Ask the user to sign out and sign in again to refresh the ID token.');
