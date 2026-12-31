import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Lock,
  LogOut,
  ShieldX,
} from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
} from '../firebase';
import { LanguageCode, LogoMode } from '../types/storeTypes';
import { BrandLogo } from './BrandLogo';

interface AdminAuthGateProps {
  lang: LanguageCode;
  siteName: string;
  ownerName: string;
  logoMode: LogoMode;
  customLogoUrl?: string;
  onNavigate: (path: string) => void;
  children: (ctx: { adminEmail: string; onSignOut: () => Promise<void> }) => ReactNode;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}

function getFriendlyAuthError(err: unknown, lang: LanguageCode): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return lang === 'bn'
      ? 'Google সাইন-ইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।'
      : 'Google sign-in window was closed. Please try again.';
  }
  if (code === 'auth/popup-blocked') {
    return lang === 'bn'
      ? 'ব্রাউজার পপআপ ব্লক করেছে। পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।'
      : 'Your browser blocked the sign-in popup. Please allow popups and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    return lang === 'bn'
      ? `এই ডোমেইনটি (${host}) অনুমোদিত তালিকায় নেই। Firebase Console → Authentication → Settings → Authorized domains-এ যুক্ত করুন।`
      : `This domain (${host}) is not authorized yet. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/network-request-failed') {
    return lang === 'bn'
      ? 'ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      : 'Network error while signing in. Please check your connection and try again.';
  }
  return lang === 'bn'
    ? 'সাইন ইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
    : 'Unable to complete sign-in. Please try again.';
}

async function syncAdminRecord(user: User, fallbackOwnerName: string): Promise<void> {
  if (!user.email) return;
  const docPath = `admins/${user.uid}`;
  const docRef = doc(db, 'admins', user.uid);
  const rawName = (user.displayName || fallbackOwnerName || 'Administrator').trim();
  const safeDisplayName = rawName.slice(0, 120) || 'Administrator';

  let exists = false;
  try {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        displayName: safeDisplayName,
        lastLoginAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    return;
  }

  try {
    await setDoc(docRef, {
      uid: user.uid,
      email: user.email,
      displayName: safeDisplayName,
      role: 'owner',
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function AdminAuthGate({
  lang,
  siteName,
  ownerName,
  logoMode,
  customLogoUrl,
  onNavigate,
  children,
}: AdminAuthGateProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [syncWarning, setSyncWarning] = useState('');
  const syncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        syncedUidRef.current = null;
        setSyncWarning('');
      }
    });
    return unsubscribe;
  }, []);

  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.emailVerified === true &&
    isAuthorizedAdminEmail(user?.email);

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin || !user) return;
    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    void syncAdminRecord(user, ownerName).catch(() => {
      syncedUidRef.current = null;
      setSyncWarning(
        lang === 'bn'
          ? 'নিরাপদ লগইন সফল হয়েছে, তবে ক্লাউড লগ সিঙ্ক সাময়িকভাবে বিচ্ছিন্ন ছিল।'
          : 'Verified login succeeded, though cloud profile sync is temporarily unavailable.'
      );
    });
  }, [authReady, isAuthorizedAdmin, lang, ownerName, user]);

  async function handleGoogleSignIn(): Promise<void> {
    setBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(getFriendlyAuthError(error, lang));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut(): Promise<void> {
    setBusy(true);
    setAuthError('');
    setSyncWarning('');
    try {
      await signOut(auth);
      syncedUidRef.current = null;
    } catch (error) {
      setAuthError(getFriendlyAuthError(error, lang));
    } finally {
      setBusy(false);
    }
  }

  async function handleSwitchAccount(): Promise<void> {
    setBusy(true);
    setAuthError('');
    setSyncWarning('');
    try {
      await signOut(auth);
      syncedUidRef.current = null;
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(getFriendlyAuthError(error, lang));
    } finally {
      setBusy(false);
    }
  }

  if (!authReady) {
    return (
      <section className="sc-luxury-surface min-h-[72vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-[440px] bg-[#141418]/90 backdrop-blur-xl border border-[#F4F3EE]/12 p-10 text-center space-y-4">
          <Loader2 className="w-7 h-7 text-[#6BB0A1] animate-spin mx-auto" />
          <p className="text-sm text-[#B3B4AE]">
            {lang === 'bn' ? 'যাচাই করা হচ্ছে…' : 'Verifying session…'}
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="sc-luxury-surface min-h-[78vh] flex items-center justify-center px-4 sm:px-6 py-16">
        <div className="w-full max-w-[460px] p-2.5 border border-[#F4F3EE]/10 bg-[#141418]/50 backdrop-blur-sm">
          <div className="bg-[#121216] border border-[#F4F3EE]/12 p-8 sm:p-10 space-y-7 text-[#F4F3EE]">
            <div className="flex flex-col items-center text-center space-y-4">
              <BrandLogo
                mode={logoMode}
                customLogoUrl={customLogoUrl}
                siteName={siteName}
                variant="drawer"
              />
              <div className="flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[#6BB0A1]">
                <Lock className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'সুরক্ষিত প্রবেশ' : 'Restricted Access'}</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#F4F3EE] leading-tight">
                {lang === 'bn' ? 'অ্যাডমিন পোর্টাল' : 'Admin Portal'}
              </h1>
              <p className="text-sm text-[#B3B4AE] leading-relaxed max-w-xs">
                {lang === 'bn'
                  ? 'কন্ট্রোল সেন্টারে প্রবেশ করতে আপনার অনুমোদিত Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।'
                  : 'Sign in with an authorized Google account to access the control center.'}
              </p>
            </div>

            {authError && (
              <div className="bg-[#C1155B]/12 border border-[#C1155B]/45 px-4 py-3 flex items-start gap-2.5 text-xs text-[#F4F3EE]">
                <AlertTriangle className="w-4 h-4 text-[#C1155B] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{authError}</span>
              </div>
            )}

            <div className="space-y-3 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full h-12 bg-[#F4F3EE] hover:bg-white disabled:opacity-60 text-[#111111] text-sm font-semibold tracking-[0.01em] transition-all duration-200 hover:-translate-y-0.5 flex items-center justify-center gap-3 shadow-sm"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#111111]" />
                ) : (
                  <GoogleMark />
                )}
                <span>
                  {lang === 'bn' ? 'Continue with Google' : 'Continue with Google'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="w-full h-11 bg-transparent border border-[#F4F3EE]/16 hover:border-[#6BB0A1] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium tracking-[0.04em] transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'স্টোরে ফিরে যান' : 'Back to Store'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="sc-luxury-surface min-h-[78vh] flex items-center justify-center px-4 sm:px-6 py-16">
        <div className="w-full max-w-[460px] p-2.5 border border-[#C1155B]/30 bg-[#141418]/50 backdrop-blur-sm">
          <div className="bg-[#121216] border border-[#C1155B]/45 p-8 sm:p-10 space-y-6 text-[#F4F3EE]">
            <div className="flex flex-col items-center text-center space-y-3 border-b border-[#F4F3EE]/10 pb-6">
              <div className="w-12 h-12 bg-[#C1155B]/15 border border-[#C1155B]/50 flex items-center justify-center">
                <ShieldX className="w-6 h-6 text-[#C1155B]" />
              </div>
              <h1 className="font-serif text-3xl text-[#F4F3EE]">
                {lang === 'bn' ? 'প্রবেশাধিকার নেই' : 'Access Denied'}
              </h1>
              <p className="text-sm text-[#B3B4AE] leading-relaxed">
                {lang === 'bn'
                  ? 'এই Google অ্যাকাউন্টটি অ্যাডমিন পোর্টালের জন্য অনুমোদিত নয়। অনুগ্রহ করে সঠিক অ্যাকাউন্ট দিয়ে আবার চেষ্টা করুন।'
                  : 'This Google account is not authorized to access this portal. Please try another account.'}
              </p>
            </div>

            {authError && (
              <div className="bg-[#C1155B]/12 border border-[#C1155B]/45 px-4 py-3 flex items-start gap-2.5 text-xs text-[#F4F3EE]">
                <AlertTriangle className="w-4 h-4 text-[#C1155B] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{authError}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSwitchAccount()}
                className="w-full h-12 bg-[#F4F3EE] hover:bg-white disabled:opacity-60 text-[#111111] text-sm font-semibold transition-colors flex items-center justify-center gap-3"
              >
                {busy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#111111]" />
                ) : (
                  <GoogleMark />
                )}
                <span>
                  {lang === 'bn' ? 'অন্য Google অ্যাকাউন্ট দিয়ে চেষ্টা করুন' : 'Try another Google account'}
                </span>
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSignOut()}
                  className="h-10 bg-[#18181D] border border-[#F4F3EE]/16 hover:border-[#C1155B] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="h-10 bg-transparent border border-[#F4F3EE]/16 hover:border-[#6BB0A1] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Store'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {syncWarning && (
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-6">
          <div className="bg-[#141418] border border-[#6BB0A1]/40 px-4 py-2.5 flex items-center gap-2 text-xs text-[#B3B4AE]">
            <AlertTriangle className="w-4 h-4 text-[#6BB0A1] shrink-0" />
            <span>{syncWarning}</span>
          </div>
        </div>
      )}
      {children({
        adminEmail: user.email || '',
        onSignOut: handleSignOut,
      })}
    </>
  );
}
