import { useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CAFE_CONTACT,
  CAFE_INFO_STRIP,
  HERO_IMAGE,
  LOGO_IMAGE,
  MENU_ITEMS,
} from './data/cafeData';
import { ActivePage, Header } from './components/Header';
import { MenuPage } from './components/MenuPage';
import { EventsPage } from './components/EventsPage';
import { OrderByCallPage } from './components/OrderByCallPage';
import { MerchandisePage } from './components/MerchandisePage';
import { AboutPage } from './components/AboutPage';
import { RewardsPage } from './components/RewardsPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { TermsPage } from './components/TermsPage';
import {
  ReservationSection,
  TableReservation,
} from './components/ReservationSection';
import {
  browserPopupRedirectResolver,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { SafeImage } from './components/SafeImage';
import { auth, googleProvider } from './lib/firebase';
import {
  checkIsAdmin,
  CloudMemberPass,
  CloudPrivateContact,
  CloudTokenTransaction,
  ensureMemberPass,
  loadPrivateContact,
  subscribeMemberPassAndTransactions,
} from './lib/tribePassService';

const RESERVATION_STORAGE_KEY = 'tribe_cafe_reservation_v1';
const FEATURED_PREVIEW_ITEMS = MENU_ITEMS.slice(0, 3);

function getPageFromHash(): ActivePage {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  if (hash === '#/menu' || hash === '#/beverages') return 'menu';
  if (hash === '#/rewards') return 'rewards';
  if (hash === '#/events') return 'events';
  if (hash === '#/order') return 'order';
  if (hash === '#/merchandise') return 'merchandise';
  if (hash === '#/about') return 'about';
  if (hash === '#/privacy') return 'privacy';
  if (hash === '#/terms') return 'terms';
  return 'home';
}

function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function formatGoogleAuthError(error: unknown): string {
  const errObj = error as { code?: unknown; message?: unknown } | null;
  const code = typeof errObj?.code === 'string' ? errObj.code : '';
  const msg = error instanceof Error ? error.message : String(error);
  const inIframe = isRunningInIframe();
  const host = typeof window !== 'undefined' ? window.location.hostname : 'this site';

  if (code === 'auth/popup-closed-by-user' || msg.includes('popup-closed-by-user')) {
    return 'Sign-in window was closed before completing Google Sign-In. Please try again.';
  }
  if (code === 'auth/cancelled-popup-request' || msg.includes('cancelled-popup-request')) {
    return 'A Google Sign-In window is already pending. Close any open sign-in window and click Sign In with Google once.';
  }
  if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
    return inIframe
      ? 'Your browser blocked the sign-in popup inside this embedded view. Allow popups in the address bar or use Open in New Tab to Sign In.'
      : 'Your browser blocked the Google Sign-In popup. Allow popups for this site in your browser bar or Brave Shields and try again.';
  }
  if (code === 'auth/unauthorized-domain' || msg.includes('unauthorized-domain')) {
    return `Sign-in failed because "${host}" is not listed under Authorized Domains in Firebase Authentication (${code || 'auth/unauthorized-domain'}).`;
  }
  if (code === 'auth/operation-not-allowed' || msg.includes('operation-not-allowed')) {
    return 'Google Sign-In is not enabled in Firebase Authentication -> Sign-in method (auth/operation-not-allowed).';
  }
  if (code === 'auth/network-request-failed' || msg.includes('network-request-failed')) {
    return 'Network error during Google Sign-In (auth/network-request-failed). Check your connection or allow Google sign-in requests in Brave Shields.';
  }
  if (
    code === 'auth/web-storage-unsupported' ||
    code === 'auth/operation-not-supported-in-this-environment'
  ) {
    return inIframe
      ? `Browser storage/cookies are restricted in this embedded view (${code}). Click Open in New Tab to Sign In.`
      : `This browser is blocking cookies or storage needed for Google Sign-In (${code}). Allow cookies for this site and try again.`;
  }

  const codeTag = code ? ` (${code})` : '';
  return inIframe
    ? `Could not complete Google Sign-In inside the embedded view${codeTag}. Try Open in New Tab to Sign In, or allow popups and lower Brave Shields for this site.`
    : `Could not complete Google Sign-In${codeTag}. If using Brave, allow popups or lower Brave Shields for this site and try again.`;
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>(getPageFromHash);
  const [menuKind, setMenuKind] = useState<'food' | 'beverages'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/beverages'
      ? 'beverages'
      : 'food'
  );

  const [savedReservation, setSavedReservation] = useState<TableReservation | null>(() => {
    try {
      const saved = localStorage.getItem(RESERVATION_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as TableReservation) : null;
    } catch {
      return null;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [memberPass, setMemberPass] = useState<CloudMemberPass | null>(null);
  const [privateContact, setPrivateContact] = useState<CloudPrivateContact | null>(null);
  const [transactions, setTransactions] = useState<CloudTokenTransaction[]>([]);
  const [passLoading, setPassLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    void getRedirectResult(auth).catch((error) => {
      setAuthError(formatGoogleAuthError(error));
    });

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        setAuthError('');
      } else {
        setIsAdmin(false);
        setMemberPass(null);
        setPrivateContact(null);
        setTransactions([]);
        setPassLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid || null;

  useEffect(() => {
    if (!authReady || !uid || !user) return;
    let active = true;
    let unsubFirestore: (() => void) | undefined;

    setPassLoading(true);
    setAuthError('');

    const initMember = async () => {
      try {
        const [pass, adminFlag, contact] = await Promise.all([
          ensureMemberPass(user),
          checkIsAdmin(user),
          loadPrivateContact(uid),
        ]);
        if (!active) return;
        setMemberPass(pass);
        setIsAdmin(adminFlag);
        setPrivateContact(contact);

        unsubFirestore = subscribeMemberPassAndTransactions(
          uid,
          (livePass) => {
            if (active && livePass) setMemberPass(livePass);
          },
          (liveTxs) => {
            if (active) setTransactions(liveTxs);
          }
        );
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof Error
              ? 'Could not load your Tribe Pass right now. Please try signing in again.'
              : 'Could not load your Tribe Pass.'
          );
        }
      } finally {
        if (active) setPassLoading(false);
      }
    };

    void initMember();

    return () => {
      active = false;
      if (unsubFirestore) unsubFirestore();
    };
  }, [authReady, uid]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
      if (window.location.hash === '#/beverages') {
        setMenuKind('beverages');
      } else if (window.location.hash === '#/menu') {
        setMenuKind('food');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = useCallback((page: ActivePage, sectionId?: string) => {
    setActivePage(page);

    if (page !== 'home') {
      const targetHash = `#/${page}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo(0, 0);
      return;
    }

    if (window.location.hash.startsWith('#/')) {
      window.history.pushState(null, '', sectionId ? `#${sectionId}` : '#top');
    }

    window.setTimeout(() => {
      if (!sectionId || sectionId === 'top') {
        window.scrollTo(0, 0);
        return;
      }
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView();
      }
    }, 20);
  }, []);

  const handleReserveTable = (reservation: TableReservation) => {
    setSavedReservation(reservation);
    try {
      localStorage.setItem(RESERVATION_STORAGE_KEY, JSON.stringify(reservation));
    } catch {
      // Ignore storage errors
    }
  };

  const handleCancelReservation = () => {
    setSavedReservation(null);
    try {
      localStorage.removeItem(RESERVATION_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    } catch (error) {
      setAuthError(formatGoogleAuthError(error));
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleProfileUpdated = (displayName: string, phone: string) => {
    setMemberPass((prev) => (prev ? { ...prev, displayName } : prev));
    setPrivateContact((prev) => (prev ? { ...prev, phone } : prev));
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      <Header activePage={activePage} memberPass={memberPass} onNavigate={navigateTo} />

      <main className="flex-1">
        {activePage === 'menu' && (
          <MenuPage
            menuKind={menuKind}
            onSwitchMenuKind={(kind) => setMenuKind(kind)}
            onBackHome={(sectionId) => navigateTo('home', sectionId)}
            onOpenOrderByCall={() => navigateTo('order')}
          />
        )}
        {activePage === 'rewards' && (
          <RewardsPage
            authReady={authReady}
            user={user}
            isAdmin={isAdmin}
            memberPass={memberPass}
            privateContact={privateContact}
            transactions={transactions}
            passLoading={passLoading}
            authError={authError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onProfileUpdated={handleProfileUpdated}
            onOpenMerchandise={() => navigateTo('merchandise')}
            onOpenOrderByCall={() => navigateTo('order')}
            onBackHome={(sectionId) => navigateTo('home', sectionId)}
          />
        )}
        {activePage === 'events' && (
          <EventsPage onBackHome={(sectionId) => navigateTo('home', sectionId)} />
        )}
        {activePage === 'order' && (
          <OrderByCallPage
            user={user}
            isAdmin={isAdmin}
            memberId={memberPass?.memberId || null}
            memberName={memberPass?.displayName || user?.displayName || null}
            memberPhone={privateContact?.phone || null}
            onBackHome={(sectionId) => navigateTo('home', sectionId)}
            onOpenRewards={() => navigateTo('rewards')}
          />
        )}
        {activePage === 'merchandise' && (
          <MerchandisePage onBackHome={(sectionId) => navigateTo('home', sectionId)} />
        )}
        {activePage === 'about' && (
          <AboutPage onBackHome={(sectionId) => navigateTo('home', sectionId)} />
        )}
        {activePage === 'privacy' && (
          <PrivacyPolicyPage onBackHome={(sectionId) => navigateTo('home', sectionId)} />
        )}
        {activePage === 'terms' && (
          <TermsPage onBackHome={(sectionId) => navigateTo('home', sectionId)} />
        )}

        {activePage === 'home' && (
          <>
            {/* Section 1: Storefront Hero with Official PNG Logo */}
            <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 lg:pt-14 lg:pb-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <div className="lg:col-span-6 flex flex-col justify-center items-start space-y-5 py-2">
                  <h1 className="sr-only">The Tribe | Eat. Vibe. Belong.</h1>

                  <div className="py-1 inline-flex items-center">
                    <SafeImage
                      src={LOGO_IMAGE.src}
                      alt={LOGO_IMAGE.alt}
                      fallbackLabel="The Tribe"
                      className="w-44 sm:w-52 h-auto object-contain"
                    />
                  </div>

                  <p className="text-xs font-medium tracking-wide text-zinc-500">
                    Sundaram Building, Birhata More / Perbirhata · Bardhaman, West Bengal
                  </p>

                  <p className="text-base text-zinc-700 leading-relaxed max-w-lg">
                    Cafe and multi-cuisine dining on Sadharghat Road in Alisha. Open daily from 1:00 PM for continental pastas, thin-crust pizzas, Indo-Chinese starters, tandoor kebabs, hot brews, boba drinks, and mocktails.
                  </p>
                </div>

                <div className="lg:col-span-6">
                  <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[400px] rounded-xl overflow-hidden bg-[#E9E9E2] border border-zinc-200">
                    <SafeImage
                      src={HERO_IMAGE.src}
                      alt={HERO_IMAGE.alt}
                      fallbackLabel="The Tribe"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 sm:p-6">
                      <p className="text-xs text-white/95 font-medium">
                        Open Daily 1:00 PM – 11:00 PM (Sat till 10:30 PM) · Birhata More, Burdwan
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Explore The Tribe (Immediately after the hero picture) */}
            <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12 lg:pb-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-2">
                  <p className="text-xs text-zinc-500">The Tribe Directory</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]">
                    Explore The Tribe
                  </h2>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('home', 'reserve')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] bg-[#523018] hover:bg-[#3F2412] text-sm font-medium text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Reserve Table
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {/* 1. Single Menu Folder (Food & Dining + Beverages) */}
                <button
                  type="button"
                  onClick={() => navigateTo('menu')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">01.</span>
                      <span>Food &amp; Beverages</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Menu
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Open both our Food &amp; Dining Menu and Beverages Menu in one place.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Open Menu Folder <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 2. Events (Coming Soon) */}
                <button
                  type="button"
                  onClick={() => navigateTo('events')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">02.</span>
                      <span className="text-[#523018] font-medium">Coming Soon</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Events
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Acoustic evenings, open mic nights, and weekend community gatherings coming to Perbirhata.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Preview Events <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 3. Order Online (Menu + -> Address -> Payment QR / Billing Amount) */}
                <button
                  type="button"
                  onClick={() => navigateTo('order')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">03.</span>
                      <span>Menu · Address · Payment QR</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Order Online
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Add dishes with +, enter your Bardhaman address, and choose Payment QR or Cash on Delivery for your bill.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Start Ordering <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 4. Merchandise */}
                <button
                  type="button"
                  onClick={() => navigateTo('merchandise')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">04.</span>
                      <span className="text-[#523018] font-medium">Coming Soon</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Merchandise
                    </h3>
                    <p className="text-sm text-zinc-600">
                      TR!BE crew tees, ceramic mugs, canvas totes, and cork coasters launching soon.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Preview Upcoming Merch <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 5. Reserve a Table & Contact Us */}
                <button
                  type="button"
                  onClick={() => navigateTo('home', 'reserve')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">05.</span>
                      <span>Table Booking</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Reserve a Table &amp; Contact Us
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Book a booth or group table ahead of your visit, or reach us at {CAFE_CONTACT.phoneDisplay}.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Reserve a Table <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 6. About The Tribe & The Founders */}
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-zinc-500 tabular-nums">06.</div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      About The Tribe &amp; Founders
                    </h3>
                    <p className="text-sm text-zinc-600">
                      The story behind our founders’ vision and the Eat. Vibe. Belong. philosophy in Bardhaman.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                    Read Our Story <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </button>

                {/* 7. The Tribe Reward Token System (Full-width loyalty row below blueprint grid) */}
                <button
                  type="button"
                  onClick={() => navigateTo('rewards')}
                  className="md:col-span-2 lg:col-span-3 text-left bg-white border border-zinc-200 hover:border-[#523018] rounded-xl p-6 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="space-y-1.5 max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono tabular-nums">07.</span>
                      <span>Loyalty Pass</span>
                      <span aria-hidden="true">·</span>
                      <span>10 TR!BE Tokens per ₹100 Spent</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#141413] group-hover:text-[#523018] transition-colors">
                      Tribe Reward Tokens
                    </h3>
                    <p className="text-sm text-zinc-600">
                      Earn tokens on every dine-in bill, WhatsApp call order, and table reservation to claim free official TR!BE merchandise when it launches.
                    </p>
                  </div>

                  <div className="flex sm:flex-col sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                    <div className="text-sm font-mono font-semibold text-[#141413] tabular-nums">
                      {memberPass
                        ? `${memberPass.balance} TR!BE Tokens · ${memberPass.memberId}`
                        : 'Personal Pass · +50 Token Welcome'}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018]">
                      {memberPass ? 'Open My Tribe Pass' : 'Activate Your Tribe Pass'}{' '}
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </div>

              {/* 4-column Cafe Info Strip */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-zinc-200 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 bg-white rounded-lg">
                {CAFE_INFO_STRIP.map((item) => (
                  <div key={item.label} className="p-5 space-y-1">
                    <div className="text-xs text-zinc-500">{item.label}</div>
                    <div className="text-sm font-semibold text-[#141413] tabular-nums">
                      {item.value}
                    </div>
                    <div className="text-xs text-zinc-600">{item.detail}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 3: Featured Dishes Preview */}
            <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 border-t border-zinc-200">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="space-y-1.5">
                  <p className="text-xs text-zinc-500">From Our Kitchen</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141413]">
                    Featured Dishes
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo('menu')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] border border-zinc-300 bg-white hover:border-[#141413] text-sm font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Open Menu
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {FEATURED_PREVIEW_ITEMS.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFEFEA]">
                      {item.image && (
                        <SafeImage
                          src={item.image}
                          alt={item.imageAlt || item.name}
                          fallbackLabel={item.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-2">
                        <div className="text-xs text-zinc-500">{item.originMeta}</div>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-base font-semibold text-[#141413]">
                            {item.name}
                          </h3>
                          <span className="text-[15px] font-semibold text-[#141413] tabular-nums shrink-0">
                            ₹{item.price}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <p className="text-xs text-zinc-500 pt-3 border-t border-zinc-100">
                        Highlights: {item.tastingNotes}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Section 4: Contact Us & Table Reservations */}
            <ReservationSection
              savedReservation={savedReservation}
              memberPass={memberPass}
              onReserve={handleReserveTable}
              onCancelReservation={handleCancelReservation}
              onOpenAbout={() => navigateTo('about')}
              onOpenRewards={() => navigateTo('rewards')}
            />
          </>
        )}
      </main>

      {/* Quiet Footer */}
      <footer id="visit" className="bg-[#F8F8F6] border-t border-zinc-200 py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-zinc-200">
            <div className="space-y-2">
              <div className="font-display text-lg font-semibold text-[#523018]">
                The Tribe
              </div>
              <p className="text-xs font-medium tracking-[0.12em] text-zinc-500">
                EAT. VIBE. BELONG.
              </p>
              <p className="text-sm text-zinc-600 leading-relaxed pt-1">
                Multi-cuisine casual dining, coffee, mocktails, and evening hangouts at Birhata More, Burdwan.
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="font-semibold text-[#141413]">Contact Us</div>
              <p className="text-zinc-600">
                {CAFE_CONTACT.addressLine1} ({CAFE_CONTACT.addressLine2})
              </p>
              <p className="text-zinc-600">{CAFE_CONTACT.cityPin}</p>
              <p className="pt-1">
                <a
                  href={CAFE_CONTACT.phoneHref}
                  className="font-medium text-[#523018] hover:underline tabular-nums"
                >
                  {CAFE_CONTACT.phoneDisplay}
                </a>
              </p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="font-semibold text-[#141413]">Hours</div>
              <p className="text-zinc-600 tabular-nums">{CAFE_CONTACT.hoursWeek}</p>
              <p className="text-zinc-600 tabular-nums">{CAFE_CONTACT.hoursSat}</p>
            </div>

            <div className="space-y-2 text-sm">
              <div className="font-semibold text-[#141413]">Explore</div>
              <ul className="space-y-1.5 text-zinc-600">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('menu')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Menu (Food &amp; Beverages)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('rewards')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Tribe Reward Tokens
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('events')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Events (Coming Soon)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('order')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Order Online
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('merchandise')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Merchandise (Coming Soon)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    About The Tribe &amp; Founders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('privacy')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateTo('terms')}
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
            <p>© {new Date().getFullYear()} The Tribe, Bardhaman. All rights reserved.</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('privacy')}
                className="hover:text-[#141413] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => navigateTo('terms')}
                className="hover:text-[#141413] transition-colors cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <span aria-hidden="true">·</span>
              <span>Eat. Vibe. Belong.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
