import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const REDEEM_CODE_CONSTRAINTS = {
  minLen: 3,
  maxLen: 24,
  minDiscountNpr: 1,
  maxDiscountNpr: 649,
  noteMax: 80,
  codePattern: /^[A-Z0-9_-]+$/,
} as const;

export interface RedeemCodeRecord {
  id: string;
  code: string;
  discountNpr: number;
  active: boolean;
  note?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AppliedRedeemCode {
  code: string;
  discountNpr: number;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

export function normalizeRedeemCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

/** Customers call this with an exact code string — Firestore denies listing/scraping codes */
export async function validateRedeemCode(rawCode: string): Promise<AppliedRedeemCode> {
  if (!auth.currentUser) {
    throw new Error('Please sign in with Google first to apply a redeem code.');
  }

  const code = normalizeRedeemCode(rawCode);
  if (
    code.length < REDEEM_CODE_CONSTRAINTS.minLen ||
    code.length > REDEEM_CODE_CONSTRAINTS.maxLen ||
    !REDEEM_CODE_CONSTRAINTS.codePattern.test(code)
  ) {
    throw new Error('Invalid code format. Use 3–24 letters, numbers, "-" or "_".');
  }

  const path = `redeemCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'redeemCodes', code));
    if (!snap.exists()) {
      throw new Error('This redeem code does not exist.');
    }
    const data = snap.data() as Record<string, unknown>;
    if (data.active !== true) {
      throw new Error('This redeem code is currently disabled.');
    }
    const discountNpr = Math.round(Number(data.discountNpr ?? 0));
    if (
      discountNpr < REDEEM_CODE_CONSTRAINTS.minDiscountNpr ||
      discountNpr > REDEEM_CODE_CONSTRAINTS.maxDiscountNpr
    ) {
      throw new Error('This redeem code is invalid.');
    }
    return { code, discountNpr };
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes('does not exist') ||
        error.message.includes('currently disabled') ||
        error.message.includes('is invalid'))
    ) {
      throw error;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchAllRedeemCodesForAdmin(): Promise<RedeemCodeRecord[]> {
  const path = 'redeemCodes';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((snap) => {
      const data = snap.data() as Record<string, unknown>;
      return {
        id: snap.id,
        code: String(data.code ?? snap.id),
        discountNpr: Math.round(Number(data.discountNpr ?? 0)),
        active: data.active === true,
        note: typeof data.note === 'string' ? data.note : undefined,
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createRedeemCodeAsAdmin(input: {
  code: string;
  discountNpr: number;
  note?: string;
}): Promise<RedeemCodeRecord> {
  const code = normalizeRedeemCode(input.code);
  const discountNpr = Math.round(Number(input.discountNpr));
  const note = (input.note ?? '').trim().slice(0, REDEEM_CODE_CONSTRAINTS.noteMax);

  if (
    code.length < REDEEM_CODE_CONSTRAINTS.minLen ||
    code.length > REDEEM_CODE_CONSTRAINTS.maxLen ||
    !REDEEM_CODE_CONSTRAINTS.codePattern.test(code)
  ) {
    throw new Error('Code must be 3–24 characters using A–Z, 0–9, "-" or "_".');
  }
  if (
    !Number.isFinite(discountNpr) ||
    discountNpr < REDEEM_CODE_CONSTRAINTS.minDiscountNpr ||
    discountNpr > REDEEM_CODE_CONSTRAINTS.maxDiscountNpr
  ) {
    throw new Error('Discount must be between Rs. 1 and Rs. 649.');
  }

  const path = `redeemCodes/${code}`;
  try {
    const existing = await getDoc(doc(db, 'redeemCodes', code));
    if (existing.exists()) {
      throw new Error(`Code "${code}" already exists.`);
    }

    const payload: Record<string, unknown> = {
      code,
      discountNpr,
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (note) {
      payload.note = note;
    }

    await setDoc(doc(db, 'redeemCodes', code), payload);
    const now = Date.now();
    return {
      id: code,
      code,
      discountNpr,
      active: true,
      note: note || undefined,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleRedeemCodeActiveAsAdmin(
  code: string,
  active: boolean
): Promise<void> {
  const path = `redeemCodes/${code}`;
  try {
    await updateDoc(doc(db, 'redeemCodes', code), {
      active,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteRedeemCodeAsAdmin(code: string): Promise<void> {
  const path = `redeemCodes/${code}`;
  try {
    await deleteDoc(doc(db, 'redeemCodes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
