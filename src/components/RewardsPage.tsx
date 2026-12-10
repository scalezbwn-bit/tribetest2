import { useEffect, useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  LogIn,
  LogOut,
  RefreshCw,
  Search,
  UserPlus,
} from 'lucide-react';
import {
  calculateTokensFromBill,
  getMemberTier,
  REWARD_CATALOG,
} from '../data/rewardsData';
import {
  addStaffAdmin,
  awardTokensToMember,
  CloudAdminUser,
  CloudMemberPass,
  CloudPrivateContact,
  CloudTokenTransaction,
  fetchAdmins,
  fetchCafePaymentConfig,
  fetchRecentMemberPasses,
  findMemberPassById,
  saveCafePaymentConfig,
  updateMemberPassProfile,
} from '../lib/tribePassService';

interface RewardsPageProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  memberPass: CloudMemberPass | null;
  privateContact: CloudPrivateContact | null;
  transactions: CloudTokenTransaction[];
  passLoading: boolean;
  authError: string;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onProfileUpdated: (displayName: string, phone: string) => void;
  onOpenMerchandise: () => void;
  onOpenOrderByCall: () => void;
  onBackHome: (sectionId?: string) => void;
}

type RewardsTab = 'wallet' | 'staff';

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function RewardsPage({
  authReady,
  user,
  isAdmin,
  memberPass,
  privateContact,
  transactions,
  passLoading,
  authError,
  onSignIn,
  onSignOut,
  onProfileUpdated,
  onOpenMerchandise,
  onOpenOrderByCall,
  onBackHome,
}: RewardsPageProps) {
  const [activeTab, setActiveTab] = useState<RewardsTab>('wallet');
  const [signingIn, setSigningIn] = useState(false);

  // Profile editor
  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  // Copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Counter Staff Console state (Admin only)
  const [recentPasses, setRecentPasses] = useState<CloudMemberPass[]>([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [searchPassId, setSearchPassId] = useState('');
  const [selectedTarget, setSelectedTarget] = useState<CloudMemberPass | null>(null);
  const [staffBillAmount, setStaffBillAmount] = useState('800');
  const [staffBillRef, setStaffBillRef] = useState('');
  const [staffOrderSource, setStaffOrderSource] = useState<'dine-in' | 'call-order'>('dine-in');
  const [staffBonusTokens, setStaffBonusTokens] = useState('50');
  const [staffBonusReason, setStaffBonusReason] = useState('Birthday Table Treat');
  const [staffSubmitting, setStaffSubmitting] = useState(false);
  const [staffMessage, setStaffMessage] = useState('');
  const [staffError, setStaffError] = useState('');

  // Staff role management
  const [adminsList, setAdminsList] = useState<CloudAdminUser[]>([]);
  const [newStaffUid, setNewStaffUid] = useState('');
  const [newStaffLabel, setNewStaffLabel] = useState('');

  // Storefront UPI QR settings
  const [staffUpiId, setStaffUpiId] = useState('');
  const [staffPayeeName, setStaffPayeeName] = useState('The Tribe');

  useEffect(() => {
    if (!isAdmin && activeTab === 'staff') {
      setActiveTab('wallet');
    }
  }, [isAdmin, activeTab]);

  const loadStaffConsoleData = async () => {
    if (!isAdmin) return;
    setStaffLoading(true);
    setStaffError('');
    try {
      const [passes, admins, payCfg] = await Promise.all([
        fetchRecentMemberPasses(),
        fetchAdmins(),
        fetchCafePaymentConfig(),
      ]);
      setRecentPasses(passes);
      setAdminsList(admins);
      if (payCfg) {
        setStaffUpiId(payCfg.upiId);
        setStaffPayeeName(payCfg.payeeName);
      }
      if (!selectedTarget && memberPass) {
        setSelectedTarget(memberPass);
      } else if (selectedTarget) {
        const refreshed = passes.find((p) => p.uid === selectedTarget.uid);
        if (refreshed) setSelectedTarget(refreshed);
      }
    } catch (error) {
      setStaffError(error instanceof Error ? error.message : 'Could not load member passes.');
    } finally {
      setStaffLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && activeTab === 'staff') {
      void loadStaffConsoleData();
    }
  }, [isAdmin, activeTab]);

  const currentBalance = memberPass?.balance ?? 0;
  const currentLifetime = memberPass?.lifetimeEarned ?? 0;
  const tier = getMemberTier(currentLifetime);
  const unlockedMerchCount = REWARD_CATALOG.filter(
    (item) => currentBalance >= item.tokenCost
  ).length;
  const staffEstimatedTokens = calculateTokensFromBill(Number(staffBillAmount));

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const isEmbeddedIframe = (() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();

  const standaloneRewardsUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/rewards`
      : '#/rewards';

  const handleGoogleSignInClick = async () => {
    if (signingIn) return;
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !memberPass) return;
    const trimmedName = nameInput.trim();
    if (trimmedName.length < 2) {
      setProfileMessage('Please enter a name with at least 2 characters.');
      return;
    }
    setProfileSaving(true);
    setProfileMessage('');
    try {
      await updateMemberPassProfile(
        user.uid,
        trimmedName,
        phoneInput.trim(),
        user.email || privateContact?.email || ''
      );
      onProfileUpdated(trimmedName, phoneInput.trim());
      setEditingProfile(false);
      setProfileMessage('Tribe Pass profile saved.');
      window.setTimeout(() => setProfileMessage(''), 2500);
    } catch {
      setProfileMessage('Could not update profile right now.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSearchMemberPass = async (event: FormEvent) => {
    event.preventDefault();
    setStaffError('');
    setStaffMessage('');
    const queryCode = searchPassId.trim().toUpperCase();
    if (!queryCode) {
      setStaffError('Enter a Tribe Pass ID (e.g. TRB-7131-XXXX).');
      return;
    }
    setStaffLoading(true);
    try {
      const found = await findMemberPassById(queryCode);
      if (!found) {
        setStaffError(`No Tribe Pass found matching ${queryCode}.`);
      } else {
        setSelectedTarget(found);
        setStaffMessage(`Selected pass ${found.memberId} (${found.displayName}).`);
      }
    } catch {
      setStaffError('Failed to look up Tribe Pass ID.');
    } finally {
      setStaffLoading(false);
    }
  };

  const handleAwardBillTokens = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !selectedTarget) {
      setStaffError('Select a member Tribe Pass first.');
      return;
    }
    setStaffError('');
    setStaffMessage('');

    const amount = Number(staffBillAmount);
    if (!Number.isFinite(amount) || amount < 50) {
      setStaffError('Enter a valid bill total of ₹50 or more.');
      return;
    }

    const tokens = calculateTokensFromBill(amount);
    const receiptRef =
      staffBillRef.trim().toUpperCase() || `TB-${Math.floor(1000 + Math.random() * 9000)}`;

    setStaffSubmitting(true);
    try {
      await awardTokensToMember({
        targetUid: selectedTarget.uid,
        adminUid: user.uid,
        tokens,
        title:
          staffOrderSource === 'call-order'
            ? `Call Order Bill ₹${Math.round(amount)}`
            : `Dine-In Bill ₹${Math.round(amount)}`,
        category: staffOrderSource,
        reference: receiptRef,
      });
      setStaffMessage(
        `Awarded +${tokens} TR!BE Tokens to ${selectedTarget.memberId} (${receiptRef}).`
      );
      setStaffBillRef('');
      await loadStaffConsoleData();
    } catch {
      setStaffError('Could not issue bill tokens. Please try again.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleAwardBonusTokens = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !selectedTarget) {
      setStaffError('Select a member Tribe Pass first.');
      return;
    }
    setStaffError('');
    setStaffMessage('');

    const tokens = Math.floor(Number(staffBonusTokens));
    if (!Number.isFinite(tokens) || tokens < 1 || tokens > 1000) {
      setStaffError('Enter a bonus between 1 and 1,000 tokens.');
      return;
    }

    setStaffSubmitting(true);
    try {
      await awardTokensToMember({
        targetUid: selectedTarget.uid,
        adminUid: user.uid,
        tokens,
        title: staffBonusReason.trim() || 'Counter Bonus',
        category: 'bonus',
        reference: 'STAFF-BONUS',
      });
      setStaffMessage(
        `Awarded +${tokens} bonus TR!BE Tokens to ${selectedTarget.memberId}.`
      );
      await loadStaffConsoleData();
    } catch {
      setStaffError('Could not award bonus tokens.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleAddStaffAdmin = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setStaffError('');
    setStaffMessage('');
    const cleanUid = newStaffUid.trim();
    const cleanLabel = newStaffLabel.trim();
    if (cleanUid.length < 6 || cleanLabel.length < 2) {
      setStaffError('Enter a valid Firebase User UID and staff display name.');
      return;
    }
    setStaffSubmitting(true);
    try {
      await addStaffAdmin({
        staffUid: cleanUid,
        label: cleanLabel,
        addedByUid: user.uid,
      });
      setNewStaffUid('');
      setNewStaffLabel('');
      setStaffMessage(`Added ${cleanLabel} to Counter Staff access.`);
      await loadStaffConsoleData();
    } catch {
      setStaffError('Could not add staff member.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  const handleSavePaymentSettings = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setStaffError('');
    setStaffMessage('');
    setStaffSubmitting(true);
    try {
      const saved = await saveCafePaymentConfig({
        upiId: staffUpiId,
        payeeName: staffPayeeName,
        adminUid: user.uid,
      });
      setStaffUpiId(saved.upiId);
      setStaffPayeeName(saved.payeeName);
      setStaffMessage(`Saved official UPI QR (${saved.upiId}) for the Ordering System.`);
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : 'Could not save UPI settings.');
    } finally {
      setStaffSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onBackHome('top')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-[#141413] transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </button>

        {user && isAdmin && (
          <div
            role="tablist"
            aria-label="Rewards workspace view"
            className="inline-flex items-center gap-1 p-1 bg-[#EFEFEA] border border-zinc-200 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'wallet'}
              onClick={() => setActiveTab('wallet')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'wallet'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              My Tribe Pass
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'staff'}
              onClick={() => setActiveTab('staff')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'staff'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              Counter Staff Console
            </button>
          </div>
        )}
      </div>

      {/* Page Heading */}
      <div className="pb-8 border-b border-zinc-200 space-y-3 max-w-3xl">
        <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
          <span>The Tribe Loyalty</span>
          <span aria-hidden="true">·</span>
          <span>10 TR!BE Tokens per ₹100 Spent</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#523018] font-medium">Free Merchandise Coming Soon</span>
        </div>
        <h1 className="font-display text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-[1.1] tracking-tight text-[#141413] text-balance">
          The Tribe Reward Tokens
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          Every member holds their own permanent TR!BE Pass synced across devices. Collect tokens at Sundaram Building or on call orders toward free upcoming TR!BE merchandise.
        </p>
      </div>

      {!authReady ? (
        <div className="pt-10">
          <div className="bg-white border border-zinc-200 rounded-xl p-8 text-sm text-zinc-600">
            Loading your Tribe Pass status...
          </div>
        </div>
      ) : !user ? (
        /* Signed-out state: Invite 1-tap Google Sign-In + Preview Upcoming Free Merch */
        <div className="space-y-10 pt-8">
          <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs text-zinc-500">Individual Cloud Pass · 50 Token Welcome Bonus</div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] text-balance">
                Sign in with Google to activate your personal Tribe Pass
              </h2>
              <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
                Your unique Pass ID and token balance stay synced to your Google account across any phone, while the rest of the website stays open without login.
              </p>
              {authError && (
                <div
                  role="alert"
                  className="bg-[#FDF3F2] border border-red-200 rounded-md px-3.5 py-2.5 text-xs font-medium text-red-800 leading-relaxed max-w-xl"
                >
                  {authError}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-3">
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignInClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[46px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                {signingIn ? 'Opening Google Sign-In...' : 'Sign In with Google'}
              </button>
              {(isEmbeddedIframe || authError) && (
                <a
                  href={standaloneRewardsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  Open in New Tab to Sign In
                </a>
              )}
              <span className="text-xs text-zinc-500">
                Includes +50 welcome tokens on first sign-in
              </span>
            </div>
          </div>

          <UpcomingMerchGrid
            currentBalance={0}
            signedIn={false}
            onOpenMerchandise={onOpenMerchandise}
          />
        </div>
      ) : activeTab === 'wallet' ? (
        /* Signed-In Member Wallet */
        <div className="space-y-10 pt-8">
          {passLoading || !memberPass ? (
            <div className="bg-white border border-zinc-200 rounded-xl p-8 text-sm text-zinc-600">
              Syncing your Tribe Pass...
            </div>
          ) : (
            <>
              <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Balance Column */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2">
                    <span>Synced Cloud Balance</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#523018]">{tier.name}</span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-5xl sm:text-6xl font-semibold text-[#141413] tabular-nums">
                      {memberPass.balance}
                    </span>
                    <span className="text-sm font-semibold tracking-wide text-[#523018]">
                      TR!BE Tokens
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 max-w-xl leading-relaxed">
                    {tier.perkNote}{' '}
                    {tier.nextTierName && (
                      <span className="font-medium text-[#141413] tabular-nums">
                        Earn {tier.tokensToNext} more lifetime tokens to reach {tier.nextTierName}.
                      </span>
                    )}
                  </p>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-zinc-200 max-w-lg">
                    <div>
                      <div className="text-xs text-zinc-500">Total Collected</div>
                      <div className="text-base font-semibold text-[#141413] font-mono tabular-nums mt-0.5">
                        {memberPass.lifetimeEarned}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">Merch Goals Met</div>
                      <div className="text-base font-semibold text-[#523018] font-mono tabular-nums mt-0.5">
                        {unlockedMerchCount} / {REWARD_CATALOG.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500">Merch Claim Status</div>
                      <div className="text-sm font-semibold text-[#141413] mt-0.5">
                        Coming Soon
                      </div>
                    </div>
                  </div>
                </div>

                {/* Member Pass Column */}
                <div className="lg:col-span-5 lg:border-l lg:border-zinc-200 lg:pl-8 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-zinc-500">Digital Tribe Pass</div>
                      <div className="font-mono text-lg font-semibold text-[#141413] tabular-nums mt-0.5">
                        {memberPass.memberId}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(memberPass.memberId, 'member-id')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] border border-zinc-300 bg-[#F8F8F6] hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedId === 'member-id' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#523018]" aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          Copy ID
                        </>
                      )}
                    </button>
                  </div>

                  {editingProfile ? (
                    <form
                      onSubmit={handleSaveProfile}
                      className="space-y-3 pt-2 border-t border-zinc-200"
                    >
                      <div>
                        <label
                          htmlFor="member-name"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          Display Name
                        </label>
                        <input
                          id="member-name"
                          type="text"
                          maxLength={60}
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="member-phone"
                          className="block text-xs font-medium text-zinc-700 mb-1"
                        >
                          WhatsApp / Phone (Optional)
                        </label>
                        <input
                          id="member-phone"
                          type="tel"
                          maxLength={20}
                          value={phoneInput}
                          onChange={(e) => setPhoneInput(e.target.value)}
                          placeholder="+91 98XXX XXXXX"
                          className="w-full px-3 py-2 min-h-[40px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          disabled={profileSaving}
                          className="px-4 py-2 min-h-[40px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                        >
                          {profileSaving ? 'Saving...' : 'Save Pass Details'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProfile(false)}
                          className="px-3 py-2 min-h-[40px] border border-zinc-300 text-xs font-medium text-zinc-700 rounded-md hover:border-[#141413] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-2 pt-3 border-t border-zinc-200 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-zinc-500">Member</span>
                        <span className="font-medium text-[#141413] truncate">
                          {memberPass.displayName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-zinc-500">Google Account</span>
                        <span className="text-xs text-zinc-700 truncate">
                          {privateContact?.email || user.email}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-zinc-500">WhatsApp</span>
                        <span className="font-medium text-[#141413] tabular-nums">
                          {privateContact?.phone || 'Not added yet'}
                        </span>
                      </div>

                      {profileMessage && (
                        <p className="text-xs text-[#523018] font-medium pt-1">{profileMessage}</p>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setNameInput(memberPass.displayName);
                            setPhoneInput(privateContact?.phone || '');
                            setEditingProfile(true);
                          }}
                          className="text-xs font-semibold text-[#523018] hover:underline cursor-pointer"
                        >
                          Edit Member Details
                        </button>
                        <button
                          type="button"
                          onClick={() => void onSignOut()}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#141413] cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* How to Earn Tokens */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-2">
                  <div className="text-xs text-zinc-500">01. Dining at Sundaram Building</div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Show Your Pass ID at Billing
                  </h2>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    Share your Tribe Pass ID (<span className="font-mono font-semibold text-[#141413]">{memberPass.memberId}</span>) at our counter after your meal. Staff will credit <span className="font-semibold text-[#141413] tabular-nums">10 Tokens per ₹100</span> straight to your account.
                  </p>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="text-xs text-zinc-500">02. Ordering by Call &amp; WhatsApp</div>
                    <h2 className="font-display text-xl font-semibold text-[#141413]">
                      Include Your Pass ID on WhatsApp
                    </h2>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                      When ordering by phone, our WhatsApp helper automatically attaches your Tribe Pass ID so counter staff can credit your delivery bill tokens.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenOrderByCall}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018] hover:underline cursor-pointer self-start"
                  >
                    Open Order by Call <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <UpcomingMerchGrid
                currentBalance={memberPass.balance}
                signedIn
                onOpenMerchandise={onOpenMerchandise}
              />

              {/* Real-Time Passbook Ledger */}
              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500">Synced Passbook History</p>
                  <h2 className="font-display text-2xl font-semibold text-[#141413]">
                    Token Activity Ledger
                  </h2>
                </div>

                <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                  {transactions.length === 0 ? (
                    <div className="px-5 py-6 text-sm text-zinc-600">
                      No token activity recorded yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-200">
                      {transactions.map((tx) => {
                        const isPositive = tx.delta >= 0;
                        return (
                          <div
                            key={tx.id}
                            className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="space-y-0.5">
                              <div className="text-sm font-medium text-[#141413]">{tx.title}</div>
                              <div className="text-xs text-zinc-500 flex flex-wrap items-center gap-2 tabular-nums">
                                <span>{formatShortDate(tx.createdAtIso)}</span>
                                {tx.reference && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono">{tx.reference}</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div
                              className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                                isPositive ? 'text-[#523018]' : 'text-zinc-700'
                              }`}
                            >
                              {isPositive ? `+${tx.delta}` : tx.delta} Tokens
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Counter Staff Console (Admin RBAC Only) */
        <div className="pt-8 space-y-8">
          {(staffMessage || staffError) && (
            <div
              role={staffError ? 'alert' : 'status'}
              className={`bg-white border rounded-lg px-4 py-3 text-sm ${
                staffError ? 'border-red-300 text-red-800' : 'border-[#523018]/40 text-[#141413]'
              }`}
            >
              {staffError || staffMessage}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Member Pass Lookup & Directory */}
            <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-zinc-500">Step 01 · Find Guest Pass</div>
                  <h2 className="font-display text-xl font-semibold text-[#141413]">
                    Select Member Pass
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void loadStaffConsoleData()}
                  disabled={staffLoading}
                  aria-label="Refresh member passes"
                  className="p-2 min-h-[36px] min-w-[36px] border border-zinc-300 rounded-md text-zinc-700 hover:border-[#141413] transition-colors cursor-pointer"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${staffLoading ? 'opacity-50' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <form onSubmit={handleSearchMemberPass} className="flex gap-2">
                <input
                  type="text"
                  value={searchPassId}
                  onChange={(e) => setSearchPassId(e.target.value)}
                  placeholder="TRB-7131-XXXXXX"
                  aria-label="Search by Tribe Pass ID"
                  className="flex-1 px-3 py-2 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none font-mono uppercase"
                />
                <button
                  type="submit"
                  disabled={staffLoading}
                  className="px-4 py-2 min-h-[42px] bg-[#523018] hover:bg-[#3F2412] text-white text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  Find
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-zinc-200">
                <div className="text-xs text-zinc-500">Recent Tribe Passes ({recentPasses.length})</div>
                {recentPasses.length === 0 ? (
                  <p className="text-xs text-zinc-500 py-2">
                    No member passes found yet.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 max-h-80 overflow-y-auto">
                    {recentPasses.map((pass) => {
                      const isSelected = selectedTarget?.uid === pass.uid;
                      return (
                        <button
                          key={pass.uid}
                          type="button"
                          onClick={() => {
                            setSelectedTarget(pass);
                            setStaffError('');
                          }}
                          className={`w-full text-left py-3 px-3 rounded-md transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected ? 'bg-[#F3EFEA]' : 'hover:bg-[#F8F8F6]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#141413] truncate">
                              {pass.displayName}
                            </div>
                            <div className="font-mono text-xs text-zinc-500 tabular-nums">
                              {pass.memberId}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-mono text-sm font-semibold text-[#523018] tabular-nums">
                              {pass.balance}
                            </div>
                            <div className="text-[11px] text-zinc-500">Tokens</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Award Bill Tokens & Custom Bonus */}
            <div className="lg:col-span-7 space-y-6">
              {!selectedTarget ? (
                <div className="bg-white border border-zinc-200 rounded-xl p-6 text-sm text-zinc-600">
                  Select a guest from Recent Tribe Passes or search by Pass ID on the left to award tokens.
                </div>
              ) : (
                <>
                  <form
                    onSubmit={handleAwardBillTokens}
                    className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-zinc-100">
                      <div>
                        <div className="text-xs text-zinc-500">
                          Selected Guest · <span className="font-mono">{selectedTarget.memberId}</span>
                        </div>
                        <h2 className="font-display text-2xl font-semibold text-[#141413]">
                          {selectedTarget.displayName}
                        </h2>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-zinc-500">Current Balance</div>
                        <div className="font-mono text-xl font-semibold text-[#523018] tabular-nums">
                          {selectedTarget.balance} Tokens
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="staff-bill-amt"
                          className="block text-xs font-semibold text-[#141413] mb-1.5"
                        >
                          Bill Total (₹)
                        </label>
                        <input
                          id="staff-bill-amt"
                          type="number"
                          min={50}
                          value={staffBillAmount}
                          onChange={(e) => setStaffBillAmount(e.target.value)}
                          className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="staff-bill-ref"
                          className="block text-xs font-semibold text-[#141413] mb-1.5"
                        >
                          Receipt No. (Optional)
                        </label>
                        <input
                          id="staff-bill-ref"
                          type="text"
                          maxLength={40}
                          value={staffBillRef}
                          onChange={(e) => setStaffBillRef(e.target.value)}
                          placeholder="Auto-generate"
                          className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none font-mono uppercase"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="staff-source"
                          className="block text-xs font-semibold text-[#141413] mb-1.5"
                        >
                          Order Type
                        </label>
                        <select
                          id="staff-source"
                          value={staffOrderSource}
                          onChange={(e) =>
                            setStaffOrderSource(e.target.value as 'dine-in' | 'call-order')
                          }
                          className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                        >
                          <option value="dine-in">Dine-In Table</option>
                          <option value="call-order">Call &amp; WhatsApp Order</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100">
                      <span className="text-xs text-zinc-600 tabular-nums">
                        Tokens to issue:{' '}
                        <span className="font-mono font-semibold text-[#141413]">
                          +{staffEstimatedTokens} TR!BE Tokens
                        </span>
                      </span>
                      <button
                        type="submit"
                        disabled={staffSubmitting}
                        className="px-5 py-2.5 min-h-[44px] bg-[#523018] hover:bg-[#3F2412] disabled:opacity-60 text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                      >
                        {staffSubmitting ? 'Crediting...' : 'Credit Bill Tokens'}
                      </button>
                    </div>
                  </form>

                  <form
                    onSubmit={handleAwardBonusTokens}
                    className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
                  >
                    <h3 className="font-display text-xl font-semibold text-[#141413]">
                      Award Goodwill / Event Bonus
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="staff-bonus-amt"
                          className="block text-xs font-semibold text-[#141413] mb-1.5"
                        >
                          Bonus Tokens
                        </label>
                        <input
                          id="staff-bonus-amt"
                          type="number"
                          min={1}
                          max={1000}
                          value={staffBonusTokens}
                          onChange={(e) => setStaffBonusTokens(e.target.value)}
                          className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="staff-bonus-reason"
                          className="block text-xs font-semibold text-[#141413] mb-1.5"
                        >
                          Occasion / Note
                        </label>
                        <input
                          id="staff-bonus-reason"
                          type="text"
                          maxLength={120}
                          value={staffBonusReason}
                          onChange={(e) => setStaffBonusReason(e.target.value)}
                          className="w-full px-3 py-2.5 min-h-[44px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={staffSubmitting}
                        className="px-5 py-2.5 min-h-[44px] border border-zinc-300 bg-white hover:border-[#141413] text-sm font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                      >
                        Award Bonus Tokens
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* Counter Staff Permissions */}
              <form
                onSubmit={handleAddStaffAdmin}
                className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-xs text-zinc-500">Staff Permissions</div>
                    <h3 className="font-display text-lg font-semibold text-[#141413]">
                      Authorize Counter Cashier
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-zinc-500">
                    {adminsList.length} Staff Added
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Have a cashier sign in to Google once and share their User UID to grant them Counter Staff Console access.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={newStaffUid}
                    onChange={(e) => setNewStaffUid(e.target.value)}
                    placeholder="Firebase User UID"
                    aria-label="Firebase User UID"
                    className="sm:col-span-2 px-3 py-2 min-h-[42px] text-xs font-mono bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newStaffLabel}
                    onChange={(e) => setNewStaffLabel(e.target.value)}
                    placeholder="Cashier Name"
                    aria-label="Cashier Name"
                    className="px-3 py-2 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={staffSubmitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    Grant Staff Access
                  </button>
                </div>
              </form>

              {/* Ordering System Payment QR Config */}
              <form
                onSubmit={handleSavePaymentSettings}
                className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4"
              >
                <div className="space-y-0.5">
                  <div className="text-xs text-zinc-500">Ordering System Payment QR</div>
                  <h3 className="font-display text-lg font-semibold text-[#141413]">
                    Official Cafe UPI ID
                  </h3>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Save The Tribe&apos;s verified merchant UPI ID to render live amount-encoded UPI QR codes in Step 03 of the Order page.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={staffUpiId}
                    onChange={(e) => setStaffUpiId(e.target.value)}
                    placeholder="merchant-upi@bank"
                    aria-label="Official Cafe UPI ID"
                    className="sm:col-span-2 px-3 py-2 min-h-[42px] text-xs font-mono bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={staffPayeeName}
                    onChange={(e) => setStaffPayeeName(e.target.value)}
                    placeholder="The Tribe"
                    aria-label="Merchant Payee Name"
                    className="px-3 py-2 min-h-[42px] text-sm bg-[#F8F8F6] border border-zinc-300 rounded-md focus:border-[#523018] focus:outline-none"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={staffSubmitting}
                    className="px-4 py-2 min-h-[40px] border border-zinc-300 bg-white hover:border-[#141413] text-xs font-medium text-[#141413] rounded-md transition-colors cursor-pointer"
                  >
                    Save Payment QR Settings
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function UpcomingMerchGrid({
  currentBalance,
  signedIn,
  onOpenMerchandise,
}: {
  currentBalance: number;
  signedIn: boolean;
  onOpenMerchandise: () => void;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs text-zinc-500">
            Merchandise Only · No Free Food or Drinks · Coming Soon
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
            Upcoming Free Merchandise Rewards
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenMerchandise}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#523018] hover:underline whitespace-nowrap cursor-pointer"
        >
          Preview Merch Lineup <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REWARD_CATALOG.map((reward) => {
          const goalReached = currentBalance >= reward.tokenCost;
          const progressPct = Math.min(
            100,
            Math.round((currentBalance / reward.tokenCost) * 100)
          );

          return (
            <article
              key={reward.id}
              className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>{reward.category}</span>
                  <span className="font-medium text-[#523018] shrink-0">Coming Soon</span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[#141413]">
                    {reward.title}
                  </h3>
                  <span className="font-mono text-sm font-semibold text-[#523018] tabular-nums shrink-0">
                    {reward.tokenCost} Tokens
                  </span>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{reward.description}</p>
              </div>

              <div className="pt-4 border-t border-zinc-100 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-500">{reward.specLabel}</span>
                  {signedIn && (
                    <span className="font-mono text-[#141413] tabular-nums shrink-0">
                      {Math.min(currentBalance, reward.tokenCost)} / {reward.tokenCost} Tokens
                    </span>
                  )}
                </div>

                {signedIn && (
                  <>
                    <div className="w-full h-1.5 bg-[#EFEFEA] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#523018]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <div className="text-xs font-medium text-[#523018]">
                      {goalReached
                        ? 'Goal reached. Ready to claim when Tribe Merch launches.'
                        : `Collect ${reward.tokenCost - currentBalance} more tokens before launch.`}
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
