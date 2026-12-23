# Rise Real Estate — Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **PII Isolation**: `/users/{userId}` holds `email`, `phone`, and home coordinates. Only `request.auth.uid == userId` may read or write this document.
2. **Owner-Scoped Subcollections**: Favorites, payment method tokens, and notifications live strictly beneath `/users/{userId}` and reject all cross-user access.
3. **Tokenized Payment Only**: `/users/{userId}/paymentMethods/{methodId}` stores strictly `last4` (4 digits), `brand`, `expMonth`, `expYear`, and `stripeTokenId` — never full card numbers or CVCs.
4. **Master Gate on Messages**: Every read/write to `/conversations/{conversationId}/messages/{messageId}` checks the parent conversation's `userId` via `get()`.
5. **Listing Ownership & Visibility**: Anyone can read `active` listings; only the owning authenticated user (`ownerId == request.auth.uid`) may read drafts/sold items or update/delete their own listings.
6. **Review Uniqueness & Integrity**: Review document IDs must equal `{propertyId}_{userId}` and `userId` must match `request.auth.uid`.
7. **Immutable Completed Transactions**: Once `status == 'completed'`, no client update or delete is permitted.
8. **Temporal Integrity**: `createdAt` and `updatedAt` are enforced against `request.time` server timestamps.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Reading another user's `/users/victim-uid` profile (PII leak).
2. Creating a `/users/{uid}` profile with `uid` set to another user's ID (Identity Spoofing).
3. Injecting an extra shadow field `isAdmin: true` into `/users/{uid}` (Shadow Update).
4. Storing a 16-digit PAN `"4242424242424242"` in `paymentMethods.last4` (Schema Bypass).
5. Creating a listing with `ownerId: "victim-uid"` (Ownership Spoofing).
6. Updating someone else's listing price or title (Unauthorized Update).
7. Querying `/listings` without filtering `status == 'active'` as a non-owner (Unscoped List).
8. Creating a listing with a 300-character junk document ID (ID Poisoning).
9. Posting a review with `rating: 99` or empty comment (Value Poisoning).
10. Modifying a completed transaction's `total` from `280` to `0` (Terminal State Bypass).
11. Reading messages inside another user's `/conversations/other-convo/messages/m1` (Master Gate Bypass).
12. Creating a listing with forged client timestamp `createdAt: "2020-01-01T00:00:00Z"` (Temporal Spoofing).
