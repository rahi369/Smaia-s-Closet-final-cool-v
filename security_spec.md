# SAMIA'S CLOSET — Firestore Security Specification

## 1. Data Invariants

1. **Owner-Only Access**: Only an authenticated Google user with `request.auth.token.email` matching `'humaunrahi07@gmail.com'` or `'seo.expert.samiaa@gmail.com'` and `request.auth.token.email_verified == true` may read, create, or update their own `/admins/{adminId}` document.
2. **Self-Document Binding**: `adminId` must match `^[a-zA-Z0-9_\-]+$`, `len <= 128`, `request.auth.uid == adminId`, and `incoming().uid == adminId`.
3. **No Collection Listing or Deletion**: `allow list` and `allow delete` on `/admins/{adminId}` are unconditionally denied (`false`).
4. **Strict Schema & No Shadow Fields**: Only `uid`, `email`, `displayName`, `role`, `createdAt`, `lastLoginAt` are allowed on create (`hasAll` + `hasOnly`). Updates may only touch `displayName` and `lastLoginAt`.
5. **Immutable Identity & Role**: `uid`, `email`, `role` (`'owner'`), and `createdAt` cannot change after creation.
6. **Server-Authoritative Timestamps**: `createdAt` (on create) and `lastLoginAt` (on create & update) must strictly equal `request.time`.
7. **Default-Deny Catch-All**: All other paths in Firestore default to `allow read, write: if false;`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)

1. **Unauthenticated read** of `/admins/owner_uid`.
2. **Wrong-email authenticated user** (`attacker@gmail.com`, verified) attempting `get` or `create` on `/admins/attacker_uid`.
3. **Unverified email spoofing** (`humaunrahi07@gmail.com`, `email_verified: false`) attempting `get` or `create` on `/admins/spoof_uid`.
4. **Cross-UID write**: Verified `humaunrahi07@gmail.com` (`uid: A`) attempting to write `/admins/B`.
5. **Mismatched body UID**: `uid` field in payload differs from `request.auth.uid` / path `adminId`.
6. **Shadow field injection on create**: Adding `"isSuperAdmin": true` or `"extra": "x"` to create payload.
7. **Shadow field injection on update**: Adding `"permissions": ["*"]` to update payload.
8. **Privilege/Role poisoning**: Creating or updating with `"role": "superadmin"` or changing `role`.
9. **Immutable email tamper on update**: Attempting to change `email` to another address.
10. **Client-forged timestamp**: Sending a hardcoded past/future `Date` instead of `serverTimestamp()` for `createdAt` or `lastLoginAt`.
11. **ID poisoning & string overflow**: Using a 200-char or invalid-char document ID, or a `displayName` longer than 120 characters.
12. **Blanket collection list / delete**: Running `getDocs(collection(db, 'admins'))` or `deleteDoc(doc(db, 'admins', uid))`.
