import { useEffect, useState } from 'react';
import { isFirebaseConfigured } from '@/lib/db';

export type AppUser = { uid: string; displayName: string | null; email: string | null; photoURL: string | null };

const hasConfig = isFirebaseConfigured();
const DEMO_USER: AppUser = { uid: 'demo-user', displayName: 'Demo User', email: null, photoURL: null };

export function useAuth() {
  // hasConfig is fixed at build time, so server and client start from the same state
  const [user, setUser] = useState<AppUser | null>(hasConfig ? null : DEMO_USER);
  const [authLoading, setAuthLoading] = useState(hasConfig);

  useEffect(() => {
    if (!hasConfig) return;

    let unsubscribe: (() => void) | undefined;
    (async () => {
      const { auth } = await import('@/lib/firebase');
      const { onAuthStateChanged } = await import('firebase/auth');
      if (!auth) { setAuthLoading(false); return; }
      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser as AppUser | null);
        setAuthLoading(false);
      });
    })();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  const signInWithGoogle = async () => {
    const { auth } = await import('@/lib/firebase');
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    if (!auth) return;
    await signInWithPopup(auth, new GoogleAuthProvider());
  };

  const signOut = async () => {
    const { auth } = await import('@/lib/firebase');
    const { signOut: firebaseSignOut } = await import('firebase/auth');
    if (!auth) return;
    await firebaseSignOut(auth);
  };

  return { user, authLoading, signInWithGoogle, signOut };
}
