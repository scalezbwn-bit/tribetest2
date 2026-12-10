import { type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export const BOOTSTRAPPED_OWNER_EMAIL = 'shamimkhan66051@gmail.com';

// Validation Synchronicity constants matching firebase-blueprint.json
export const DISPLAY_NAME_MIN = 2;
export const DISPLAY_NAME_MAX = 60;
export const EMAIL_MIN = 3;
export const EMAIL_MAX = 120;
export const PHONE_MAX = 20;
export const TX_TITLE_MIN = 2;
export const TX_TITLE_MAX = 120;
export const TX_REF_MIN = 1;
export const TX_REF_MAX = 40;
export const MEMBER_ID_PATTERN = /^TRB-7131-[A-Z0-9]{4,8}$/;
export const UPI_ID_PATTERN = /^[a-zA-Z0-9._\-]+@[a-zA-Z0-9]+$/;
export const PAYEE_NAME_MIN = 2;
export const PAYEE_NAME_MAX = 60;

export interface CloudMemberPass {
  uid: string;
  memberId: string;
  displayName: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CloudPrivateContact {
  uid: string;
  email: string;
  phone: string;
  updatedAtIso: string;
}

export interface CloudTokenTransaction {
  id: string;
  uid: string;
  title: string;
  category: 'bonus' | 'dine-in' | 'call-order' | 'reservation' | 'redemption';
  delta: number;
  reference: string;
  awardedBy: string;
  createdAtIso: string;
}

export interface CloudAdminUser {
  uid: string;
  role: 'owner' | 'staff';
  label: string;
  addedBy: string;
  createdAtIso: string;
}

export interface CloudCafePaymentConfig {
  upiId: string;
  payeeName: string;
  updatedBy: string;
  updatedAtIso: string;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export function sanitizeDisplayName(raw: string | null | undefined): string {
  const cleaned = (raw || '').trim().replace(/\s+/g, ' ');
  if (cleaned.length < DISPLAY_NAME_MIN) return 'Tribe Member';
  return cleaned.slice(0, DISPLAY_NAME_MAX);
}

export function sanitizePhone(raw: string | null | undefined): string {
  return (raw || '').trim().slice(0, PHONE_MAX);
}

export function generateMemberId(uid: string): string {
  const safeChars = uid
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
  const padded = (safeChars + 'TRIBE1').slice(0, 6);
  const candidate = `TRB-7131-${padded}`;
  if (MEMBER_ID_PATTERN.test(candidate)) return candidate;
  return 'TRB-7131-TRIBE1';
}

function mapPassDoc(data: Record<string, unknown>): CloudMemberPass {
  return {
    uid: String(data.uid || ''),
    memberId: String(data.memberId || ''),
    displayName: String(data.displayName || 'Tribe Member'),
    balance: typeof data.balance === 'number' ? data.balance : 0,
    lifetimeEarned: typeof data.lifetimeEarned === 'number' ? data.lifetimeEarned : 0,
    lifetimeRedeemed: typeof data.lifetimeRedeemed === 'number' ? data.lifetimeRedeemed : 0,
    createdAtIso: timestampToIso(data.createdAt),
    updatedAtIso: timestampToIso(data.updatedAt),
  };
}

function mapTxDoc(data: Record<string, unknown>): CloudTokenTransaction {
  return {
    id: String(data.id || ''),
    uid: String(data.uid || ''),
    title: String(data.title || ''),
    category: (data.category as CloudTokenTransaction['category']) || 'bonus',
    delta: typeof data.delta === 'number' ? data.delta : 0,
    reference: String(data.reference || ''),
    awardedBy: String(data.awardedBy || ''),
    createdAtIso: timestampToIso(data.createdAt),
  };
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_OWNER_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    // Non-admins get permission-denied when reading an absent admins/{uid} if rule restricts it,
    // though our rule allows isOwner(adminUid) so getDoc is safe.
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureMemberPass(user: User): Promise<CloudMemberPass> {
  const passPath = `memberPasses/${user.uid}`;
  const passRef = doc(db, 'memberPasses', user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(passRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, passPath);
  }

  if (existingSnap.exists()) {
    return mapPassDoc(existingSnap.data() as Record<string, unknown>);
  }

  const memberId = generateMemberId(user.uid);
  const displayName = sanitizeDisplayName(user.displayName || user.email?.split('@')[0]);
  const safeEmail = (user.email || 'member@thetribe.cafe').trim().slice(0, EMAIL_MAX);

  const batch = writeBatch(db);
  batch.set(passRef, {
    uid: user.uid,
    memberId,
    displayName,
    balance: 50,
    lifetimeEarned: 50,
    lifetimeRedeemed: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'memberPasses', user.uid, 'private', 'contact'), {
    uid: user.uid,
    email: safeEmail.length >= EMAIL_MIN ? safeEmail : 'member@thetribe.cafe',
    phone: '',
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'memberPasses', user.uid, 'transactions', 'welcome'), {
    id: 'welcome',
    uid: user.uid,
    title: 'Welcome to The Tribe Loyalty Pass',
    category: 'bonus',
    delta: 50,
    reference: 'WELCOME-50',
    awardedBy: user.uid,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, passPath);
  }

  const nowIso = new Date().toISOString();
  return {
    uid: user.uid,
    memberId,
    displayName,
    balance: 50,
    lifetimeEarned: 50,
    lifetimeRedeemed: 0,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export function subscribeMemberPassAndTransactions(
  uid: string,
  onPass: (pass: CloudMemberPass | null) => void,
  onTransactions: (txs: CloudTokenTransaction[]) => void
): () => void {
  const passPath = `memberPasses/${uid}`;
  const unsubPass = onSnapshot(
    doc(db, 'memberPasses', uid),
    (snapshot) => {
      if (!snapshot.exists()) {
        onPass(null);
        return;
      }
      onPass(mapPassDoc(snapshot.data() as Record<string, unknown>));
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, passPath);
    }
  );

  const txPath = `memberPasses/${uid}/transactions`;
  const txQuery = query(
    collection(db, 'memberPasses', uid, 'transactions'),
    orderBy('createdAt', 'desc'),
    limit(25)
  );

  const unsubTx = onSnapshot(
    txQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) => mapTxDoc(d.data() as Record<string, unknown>));
      onTransactions(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, txPath);
    }
  );

  return () => {
    unsubPass();
    unsubTx();
  };
}

export async function loadPrivateContact(uid: string): Promise<CloudPrivateContact | null> {
  const contactPath = `memberPasses/${uid}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'memberPasses', uid, 'private', 'contact'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      uid: String(data.uid || uid),
      email: String(data.email || ''),
      phone: String(data.phone || ''),
      updatedAtIso: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, contactPath);
  }
}

export async function updateMemberPassProfile(
  uid: string,
  displayName: string,
  phone: string,
  email: string
): Promise<void> {
  const safeName = sanitizeDisplayName(displayName);
  const safePhone = sanitizePhone(phone);
  const safeEmail = (email || 'member@thetribe.cafe').trim().slice(0, EMAIL_MAX);

  const passPath = `memberPasses/${uid}`;
  const contactPath = `memberPasses/${uid}/private/contact`;

  try {
    await updateDoc(doc(db, 'memberPasses', uid), {
      displayName: safeName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, passPath);
  }

  try {
    const contactRef = doc(db, 'memberPasses', uid, 'private', 'contact');
    const existingContact = await getDoc(contactRef);
    if (existingContact.exists()) {
      await updateDoc(contactRef, {
        email: safeEmail.length >= EMAIL_MIN ? safeEmail : 'member@thetribe.cafe',
        phone: safePhone,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(contactRef, {
        uid,
        email: safeEmail.length >= EMAIL_MIN ? safeEmail : 'member@thetribe.cafe',
        phone: safePhone,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, contactPath);
  }
}

export async function fetchRecentMemberPasses(): Promise<CloudMemberPass[]> {
  const path = 'memberPasses';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapPassDoc(d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function findMemberPassById(memberIdQuery: string): Promise<CloudMemberPass | null> {
  const normalized = memberIdQuery.trim().toUpperCase();
  if (!MEMBER_ID_PATTERN.test(normalized)) return null;
  const path = 'memberPasses';
  try {
    const q = query(collection(db, path), where('memberId', '==', normalized), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return mapPassDoc(snap.docs[0].data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function awardTokensToMember(params: {
  targetUid: string;
  adminUid: string;
  tokens: number;
  title: string;
  category: 'bonus' | 'dine-in' | 'call-order' | 'reservation';
  reference: string;
}): Promise<void> {
  const { targetUid, adminUid, tokens, title, category, reference } = params;
  const clampedTokens = Math.max(1, Math.min(10000, Math.floor(tokens)));
  const safeTitle = title.trim().slice(0, TX_TITLE_MAX) || 'Counter Award';
  const safeRef =
    reference
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9\-_]/g, '')
      .slice(0, TX_REF_MAX) || 'COUNTER';

  const txId = `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const passPath = `memberPasses/${targetUid}`;
  const passRef = doc(db, 'memberPasses', targetUid);
  const txRef = doc(db, 'memberPasses', targetUid, 'transactions', txId);

  try {
    await runTransaction(db, async (transaction) => {
      const passSnap = await transaction.get(passRef);
      if (!passSnap.exists()) {
        throw new Error('Member Tribe Pass was not found.');
      }
      const data = passSnap.data() as Record<string, unknown>;
      const currentBalance = typeof data.balance === 'number' ? data.balance : 0;
      const currentLifetime =
        typeof data.lifetimeEarned === 'number' ? data.lifetimeEarned : currentBalance;

      transaction.update(passRef, {
        balance: currentBalance + clampedTokens,
        lifetimeEarned: currentLifetime + clampedTokens,
        updatedAt: serverTimestamp(),
      });

      transaction.set(txRef, {
        id: txId,
        uid: targetUid,
        title: safeTitle.length >= TX_TITLE_MIN ? safeTitle : 'Counter Award',
        category,
        delta: clampedTokens,
        reference: safeRef.length >= TX_REF_MIN ? safeRef : 'COUNTER',
        awardedBy: adminUid,
        createdAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, passPath);
  }
}

export async function fetchAdmins(): Promise<CloudAdminUser[]> {
  const path = 'admins';
  try {
    const q = query(collection(db, path), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      return {
        uid: String(data.uid || d.id),
        role: (data.role as 'owner' | 'staff') || 'staff',
        label: String(data.label || 'Cafe Staff'),
        addedBy: String(data.addedBy || ''),
        createdAtIso: timestampToIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addStaffAdmin(params: {
  staffUid: string;
  label: string;
  addedByUid: string;
}): Promise<void> {
  const cleanUid = params.staffUid.trim();
  const cleanLabel = params.label.trim().slice(0, DISPLAY_NAME_MAX) || 'Counter Cashier';
  const path = `admins/${cleanUid}`;

  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      role: 'staff',
      label: cleanLabel.length >= DISPLAY_NAME_MIN ? cleanLabel : 'Counter Cashier',
      addedBy: params.addedByUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchCafePaymentConfig(): Promise<CloudCafePaymentConfig | null> {
  const path = 'cafeConfig/payment';
  try {
    const snap = await getDoc(doc(db, 'cafeConfig', 'payment'));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      upiId: String(data.upiId || ''),
      payeeName: String(data.payeeName || 'The Tribe'),
      updatedBy: String(data.updatedBy || ''),
      updatedAtIso: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return null;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCafePaymentConfig(params: {
  upiId: string;
  payeeName: string;
  adminUid: string;
}): Promise<CloudCafePaymentConfig> {
  const cleanUpi = params.upiId.trim();
  const cleanPayee =
    params.payeeName.trim().slice(0, PAYEE_NAME_MAX) || 'The Tribe';
  if (!UPI_ID_PATTERN.test(cleanUpi) || cleanUpi.length < 5 || cleanUpi.length > 100) {
    throw new Error('Enter a valid merchant UPI ID (e.g. name@bank).');
  }
  const safePayee = cleanPayee.length >= PAYEE_NAME_MIN ? cleanPayee : 'The Tribe';
  const path = 'cafeConfig/payment';

  try {
    await setDoc(doc(db, 'cafeConfig', 'payment'), {
      upiId: cleanUpi,
      payeeName: safePayee,
      updatedBy: params.adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return {
    upiId: cleanUpi,
    payeeName: safePayee,
    updatedBy: params.adminUid,
    updatedAtIso: new Date().toISOString(),
  };
}
