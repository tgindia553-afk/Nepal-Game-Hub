import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import { SETUP_PLANS, SetupPlanId } from '../types/store';

export type OrderStatus = 'pending' | 'verified' | 'delivered';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const ORDER_CONSTRAINTS = {
  fullNameMax: 100,
  emailMax: 160,
  whatsappMin: 7,
  whatsappMax: 24,
  planNameMax: 80,
  adminNoteMax: 300,
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  whatsappPattern: /^[0-9+\-\s()]+$/,
} as const;

export interface OrderRecord {
  id: string;
  orderRef: string;
  ownerUid: string;
  fullName: string;
  email: string;
  whatsapp: string;
  planId: SetupPlanId;
  planName: string;
  priceNpr: number;
  redeemCode?: string;
  discountNpr?: number;
  status: OrderStatus;
  adminNote?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CreateOrderInput {
  fullName: string;
  email: string;
  whatsapp: string;
  planId: SetupPlanId;
  redeemCode?: string;
  discountNpr?: number;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return Date.now();
}

function mapDocToOrder(id: string, data: Record<string, unknown>): OrderRecord {
  return {
    id,
    orderRef: String(data.orderRef ?? id),
    ownerUid: String(data.ownerUid ?? ''),
    fullName: String(data.fullName ?? ''),
    email: String(data.email ?? ''),
    whatsapp: String(data.whatsapp ?? ''),
    planId: data.planId === 'complete' ? 'complete' : 'standard',
    planName: String(data.planName ?? ''),
    priceNpr: Number(data.priceNpr ?? 650),
    redeemCode: typeof data.redeemCode === 'string' ? data.redeemCode : undefined,
    discountNpr: typeof data.discountNpr === 'number' ? data.discountNpr : undefined,
    status:
      data.status === 'verified' || data.status === 'delivered'
        ? data.status
        : 'pending',
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : undefined,
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function createOrder(input: CreateOrderInput): Promise<OrderRecord> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google before confirming your order.');
  }

  const plan = SETUP_PLANS.find((p) => p.id === input.planId) ?? SETUP_PLANS[0];
  const fullName = input.fullName.trim().slice(0, ORDER_CONSTRAINTS.fullNameMax);
  const email = input.email.trim().slice(0, ORDER_CONSTRAINTS.emailMax);
  const whatsapp = input.whatsapp.trim().slice(0, ORDER_CONSTRAINTS.whatsappMax);

  if (!fullName) {
    throw new Error('Please enter your Full Name.');
  }
  if (!ORDER_CONSTRAINTS.emailPattern.test(email)) {
    throw new Error('Please enter a valid Email Address.');
  }
  if (
    whatsapp.length < ORDER_CONSTRAINTS.whatsappMin ||
    !ORDER_CONSTRAINTS.whatsappPattern.test(whatsapp)
  ) {
    throw new Error('Please enter a valid WhatsApp Number.');
  }

  const suffix = `${String(Date.now()).slice(-6)}${Math.floor(10 + Math.random() * 89)}`;
  const orderRef = `NGH-${suffix}`;
  const path = `orders/${orderRef}`;

  const cleanCode = input.redeemCode?.trim().toUpperCase();
  const cleanDiscount =
    typeof input.discountNpr === 'number' && input.discountNpr > 0
      ? Math.round(input.discountNpr)
      : 0;
  const hasDiscount = Boolean(cleanCode && cleanDiscount > 0);
  const finalPriceNpr = hasDiscount ? Math.max(1, plan.priceNpr - cleanDiscount) : plan.priceNpr;

  const orderDoc: Record<string, unknown> = {
    orderRef,
    ownerUid: user.uid,
    fullName,
    email,
    whatsapp,
    planId: plan.id,
    planName: plan.name.slice(0, ORDER_CONSTRAINTS.planNameMax),
    priceNpr: finalPriceNpr,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (hasDiscount && cleanCode) {
    orderDoc.redeemCode = cleanCode;
    orderDoc.discountNpr = cleanDiscount;
  }

  try {
    await setDoc(doc(db, 'orders', orderRef), orderDoc);

    const now = Date.now();
    return {
      id: orderRef,
      orderRef,
      ownerUid: user.uid,
      fullName,
      email,
      whatsapp,
      planId: plan.id,
      planName: plan.name,
      priceNpr: finalPriceNpr,
      redeemCode: hasDiscount ? cleanCode : undefined,
      discountNpr: hasDiscount ? cleanDiscount : undefined,
      status: 'pending',
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllOrdersForAdmin(): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapDocToOrder(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchMyOrders(uid: string): Promise<OrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((docSnap) =>
        mapDocToOrder(docSnap.id, docSnap.data() as Record<string, unknown>)
      )
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderAsAdmin(
  orderId: string,
  updates: { status: OrderStatus; adminNote?: string }
): Promise<void> {
  const path = `orders/${orderId}`;
  const payload: Record<string, unknown> = {
    status: updates.status,
    updatedAt: serverTimestamp(),
  };

  if (typeof updates.adminNote === 'string') {
    payload.adminNote = updates.adminNote.trim().slice(0, ORDER_CONSTRAINTS.adminNoteMax);
  }

  try {
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderAsAdmin(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
