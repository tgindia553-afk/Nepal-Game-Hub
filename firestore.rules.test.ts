/**
 * Security rules specification tests for Nepal Game Hub (firestore.rules).
 * Run with the Firebase Emulator Suite (@firebase/rules-unit-testing) when testing locally.
 */
export interface DirtyPayloadCase {
  id: number;
  name: string;
  actor: 'guest' | 'userA' | 'userB' | 'spoofedAdmin' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  notes: string;
}

export const DIRTY_DOZEN_CASES: DirtyPayloadCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Order Read',
    actor: 'guest',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    notes: 'Guest cannot read or list /orders.',
  },
  {
    id: 2,
    name: 'Cross-Customer PII Read',
    actor: 'userB',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    notes: 'Verified User B cannot read User A order PII.',
  },
  {
    id: 3,
    name: 'Blanket List Scraping',
    actor: 'userB',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    notes: 'Non-admin list query without ownerUid filter fails rule check.',
  },
  {
    id: 4,
    name: 'Email Spoofing Admin',
    actor: 'spoofedAdmin',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    notes: 'email == tgindia553@gmail.com with email_verified == false is rejected.',
  },
  {
    id: 5,
    name: 'Owner Spoofing on Create',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'ownerUid != request.auth.uid is rejected.',
  },
  {
    id: 6,
    name: 'Price Tampering',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'planId complete with priceNpr 1 is rejected.',
  },
  {
    id: 7,
    name: 'Status Shortcutting on Create',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'Creating order with status delivered is rejected.',
  },
  {
    id: 8,
    name: 'Shadow Ghost Field Injection',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'Extra field isPaid rejected by hasOnly().',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'createdAt != request.time is rejected.',
  },
  {
    id: 10,
    name: 'ID Poisoning',
    actor: 'userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    notes: 'Document ID longer than 128 chars or invalid chars is rejected.',
  },
  {
    id: 11,
    name: 'Customer Self-Approval Update',
    actor: 'userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    notes: 'Only verified admin can update status.',
  },
  {
    id: 12,
    name: 'Admin Oversized Note Value Poisoning',
    actor: 'admin',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    notes: 'adminNote > 300 chars fails isValidOrder().',
  },
];
