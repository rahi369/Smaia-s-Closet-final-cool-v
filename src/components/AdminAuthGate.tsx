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
  LogOut,
  ShieldCheck,
  ShieldX,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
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

function getFriendlyAuthError(err: unknown, lang: LanguageCode): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return lang === 'bn'
      ? 'Google লগইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।'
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
      ? `এই ডোমেইনটি (${host}) Firebase Authorized Domains-এ যুক্ত নেই। Firebase Console → Authentication → Settings → Authorized domains-এ যুক্ত করুন।`
      : `This domain (${host}) is not listed in Firebase Authorized Domains. Add it under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === 'auth/network-request-failed') {
    return lang === 'bn'
      ? 'ইন্টারনেট সংযোগে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
      : 'Network error while signing in. Please check your connection and try again.';
  }
  return lang === 'bn'
    ? 'লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
    : 'Unable to complete sign-in. Please try again.';
}

async function syncAdminRecord(user: User, fallbackOwnerName: string): Promise<void> {
  const docPath = `admins/${user.uid}`;
  const docRef = doc(db, 'admins', user.uid);
  const rawName = (user.displayName || fallbackOwnerName || 'Store Owner').trim();
  const safeDisplayName = rawName.slice(0, 120) || 'Store Owner';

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
      email: user.email || ADMIN_EMAIL,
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
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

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
      <section className="max-w-[540px] mx-auto px-4 sm:px-8 py-20">
        <div className="bg-[#18181B] border border-[#F4F3EE]/12 p-10 text-center space-y-4">
          <Loader2 className="w-7 h-7 text-[#6BB0A1] animate-spin mx-auto" />
          <p className="text-sm text-[#B3B4AE]">
            {lang === 'bn'
              ? 'অ্যাডমিন সেশন যাচাই করা হচ্ছে…'
              : 'Verifying admin session…'}
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="max-w-[560px] mx-auto px-4 sm:px-8 py-16">
        <div className="bg-[#18181B] border border-[#F4F3EE]/14 p-8 sm:p-10 space-y-6 text-[#F4F3EE]">
          <div className="flex flex-col items-center text-center space-y-3 border-b border-[#F4F3EE]/12 pb-6">
            <BrandLogo
              mode={logoMode}
              customLogoUrl={customLogoUrl}
              siteName={siteName}
              variant="drawer"
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6BB0A1]">
              {ownerName} · {siteName}
            </p>
            <h1 className="font-serif text-3xl text-[#F4F3EE]">
              {lang === 'bn' ? 'অ্যাডমিন প্যানেল লগইন' : 'Admin Panel Login'}
            </h1>
            <p className="text-sm text-[#B3B4AE] leading-relaxed">
              {lang === 'bn'
                ? 'নিরাপত্তার জন্য শুধুমাত্র অনুমোদিত ভেরিফায়েড Google অ্যাকাউন্ট দিয়েই ওনার কন্ট্রোল সেন্টারে প্রবেশ করা যাবে।'
                : 'For security, only the authorized verified Google account may access the Owner Control Center.'}
            </p>
          </div>

          <div className="bg-[#111111] border border-[#6BB0A1]/30 px-4 py-3 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#6BB0A1] shrink-0" />
            <div className="text-xs min-w-0">
              <p className="text-[#B3B4AE]">
                {lang === 'bn' ? 'অনুমোদিত অ্যাডমিন ইমেইল:' : 'Authorized Admin Email:'}
              </p>
              <p className="text-[#F4F3EE] font-semibold truncate">{ADMIN_EMAIL}</p>
            </div>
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
              onClick={() => void handleGoogleSignIn()}
              className="w-full h-12 bg-[#C1155B] hover:bg-[#a3114c] disabled:opacity-60 text-[#F4F3EE] text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2.5"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>
                {lang === 'bn'
                  ? 'Google দিয়ে লগইন করুন'
                  : 'Sign in with Google'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full h-10 bg-transparent border border-[#F4F3EE]/18 hover:border-[#6BB0A1] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'bn' ? 'স্টোরে ফিরে যান' : 'Back to Store'}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <section className="max-w-[560px] mx-auto px-4 sm:px-8 py-16">
        <div className="bg-[#18181B] border border-[#C1155B]/45 p-8 sm:p-10 space-y-6 text-[#F4F3EE]">
          <div className="flex flex-col items-center text-center space-y-3 border-b border-[#F4F3EE]/12 pb-6">
            <div className="w-12 h-12 bg-[#C1155B]/15 border border-[#C1155B]/50 flex items-center justify-center">
              <ShieldX className="w-6 h-6 text-[#C1155B]" />
            </div>
            <h1 className="font-serif text-3xl text-[#F4F3EE]">
              {lang === 'bn' ? 'প্রবেশাধিকার নেই' : 'Access Denied'}
            </h1>
            <p className="text-sm text-[#B3B4AE] leading-relaxed">
              {lang === 'bn'
                ? 'এই অ্যাকাউন্টটি অ্যাডমিন প্যানেলের জন্য অনুমোদিত নয় অথবা ইমেইল ভেরিফায়েড নয়।'
                : 'This account is not authorized for the Admin Panel or its email address is not verified.'}
            </p>
          </div>

          <div className="bg-[#111111] border border-[#F4F3EE]/12 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#B3B4AE]">
                {lang === 'bn' ? 'বর্তমান অ্যাকাউন্ট:' : 'Signed in as:'}
              </span>
              <span className="text-[#F4F3EE] font-medium truncate">
                {user.email || (lang === 'bn' ? 'অজানা' : 'Unknown')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#B3B4AE]">
                {lang === 'bn' ? 'ইমেইল ভেরিফায়েড:' : 'Email verified:'}
              </span>
              <span className={user.emailVerified ? 'text-[#6BB0A1]' : 'text-[#C1155B]'}>
                {user.emailVerified
                  ? lang === 'bn'
                    ? 'হ্যাঁ'
                    : 'Yes'
                  : lang === 'bn'
                    ? 'না'
                    : 'No'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4F3EE]/10">
              <span className="text-[#B3B4AE]">
                {lang === 'bn' ? 'অনুমোদিত অ্যাকাউন্ট:' : 'Required account:'}
              </span>
              <span className="text-[#6BB0A1] font-semibold truncate">{ADMIN_EMAIL}</span>
            </div>
          </div>

          {authError && (
            <div className="bg-[#C1155B]/12 border border-[#C1155B]/45 px-4 py-3 flex items-start gap-2.5 text-xs text-[#F4F3EE]">
              <AlertTriangle className="w-4 h-4 text-[#C1155B] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{authError}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSwitchAccount()}
              className="w-full h-11 bg-[#C1155B] hover:bg-[#a3114c] disabled:opacity-60 text-[#F4F3EE] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {busy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              <span>
                {lang === 'bn'
                  ? 'অন্য Google অ্যাকাউন্ট দিয়ে লগইন করুন'
                  : 'Switch Google Account'}
              </span>
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSignOut()}
                className="h-10 bg-[#111111] border border-[#F4F3EE]/18 hover:border-[#C1155B] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'লগআউট' : 'Sign Out'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="h-10 bg-transparent border border-[#F4F3EE]/18 hover:border-[#6BB0A1] text-[#B3B4AE] hover:text-[#F4F3EE] text-xs font-medium transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{lang === 'bn' ? 'হোমে ফিরুন' : 'Back to Store'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {syncWarning && (
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-6">
          <div className="bg-[#18181B] border border-[#6BB0A1]/40 px-4 py-2.5 flex items-center gap-2 text-xs text-[#B3B4AE]">
            <AlertTriangle className="w-4 h-4 text-[#6BB0A1] shrink-0" />
            <span>{syncWarning}</span>
          </div>
        </div>
      )}
      {children({
        adminEmail: user.email || ADMIN_EMAIL,
        onSignOut: handleSignOut,
      })}
    </>
  );
}
