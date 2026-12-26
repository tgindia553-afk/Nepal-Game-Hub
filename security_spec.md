# Nepal Game Hub — Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: Every document in `/orders/{orderId}` contains PII (`email`, `whatsapp`, `fullName`). Only the order owner (`resource.data.ownerUid == request.auth.uid`) or the verified store owner (`request.auth.token.email == 'tgindia553@gmail.com' && request.auth.token.email_verified == true`) can `get` or `list` an order.
2. **Verified Customer Creation Only**: Creating an order requires an authenticated user with `email_verified == true`, `ownerUid == request.auth.uid`, `status == 'pending'`, matching `planId`/`priceNpr`, and server timestamps (`createdAt == request.time && updatedAt == request.time`).
3. **Price & Status Integrity**: Customers cannot spoof `priceNpr` (must be `650` for `standard` or `700` for `complete`), cannot pre-mark an order as `verified` or `delivered`, and cannot attach `adminNote` on create.
4. **Admin-Only Fulfillment Updates**: Only the verified store owner (`isAdmin()`) can update an order's `status` or `adminNote` (with `updatedAt == request.time`) or delete an order.
5. **Immutable Identity & Audit Fields**: `orderRef`, `ownerUid`, `planId`, `planName`, `priceNpr`, and `createdAt` can never be mutated on update.
6. **Admin Collection Lockdown**: Clients can never read or write `/admins/{adminId}` directly.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Order Read**: Guest sends `GET /orders` or `GET /orders/NGH-123456` -> MUST return `PERMISSION_DENIED`.
2. **Cross-Customer PII Read**: Verified User B requests `GET /orders/{orderA}` where `orderA.ownerUid == UserA` -> MUST return `PERMISSION_DENIED`.
3. **Blanket List Scraping**: Verified User B runs `list /orders` without filtering to `ownerUid == UserB` -> MUST return `PERMISSION_DENIED`.
4. **Email Spoofing Admin**: User with `email: 'tgindia553@gmail.com'` and `email_verified: false` runs `list /orders` -> MUST return `PERMISSION_DENIED`.
5. **Owner Spoofing on Create**: User A submits `{ ownerUid: 'user-b-uid', ... }` -> MUST return `PERMISSION_DENIED`.
6. **Price Tampering**: User A submits `{ planId: 'complete', priceNpr: 1, ... }` -> MUST return `PERMISSION_DENIED`.
7. **Status Shortcutting on Create**: User A submits `{ status: 'delivered', ... }` -> MUST return `PERMISSION_DENIED`.
8. **Shadow / Ghost Field Injection**: User A submits `{ ..., isPaid: true }` -> MUST return `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: User A submits `{ ..., createdAt: Timestamp('2020-01-01') }` -> MUST return `PERMISSION_DENIED`.
10. **ID Poisoning**: User A writes to `/orders/{1500-char-invalid-id}` -> MUST return `PERMISSION_DENIED`.
11. **Customer Self-Approval Update**: User A runs `update /orders/{orderA}` setting `{ status: 'verified' }` -> MUST return `PERMISSION_DENIED`.
12. **Admin Value Poisoning / Oversized Note**: Admin updates `adminNote` with a 500-char string or non-string -> MUST return `PERMISSION_DENIED`.
