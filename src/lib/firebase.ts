import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Check if basic credentials exist
export const hasFirebaseConfig =
  !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
  !!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

// Prevent crashing if environment variables are not set (e.g. during build or demo run)
const app: FirebaseApp | Record<string, never> = (hasFirebaseConfig && typeof window !== 'undefined')
  ? (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig))
  : {};

// Firebase Auth instance — only valid when Firebase is configured
const auth = hasFirebaseConfig && typeof window !== 'undefined'
  ? getAuth(app as FirebaseApp)
  : null;

export { app, auth };
